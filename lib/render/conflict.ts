import { COMMON, HEADER, NOISE } from "./glsl";
import { orbitalSampler } from "@/lib/orbitals";
import { seeded } from "@/lib/random";
import type { PointsLayer } from "./engine";

// Section « Conflit » de l'accueil : à gauche de la faille, un tissu lisse creusé par des masses (analogie
// classique de la relativité générale) ; à droite, un nuage de points tirés selon |ψ|² pour l'hydrogène.
// Les deux mondes partagent la même caméra, puis se mélangent, s'effondrent et explosent.

/** Le tissu de l'espace-temps : hauteur en chaque point du sol, creusée par une étoile, deux planètes et la masse du visiteur. */
export const FABRIC = /* glsl */ `
/** x : profondeur du puits central, y : douceur du fond, z : rayon de l'étoile, w : lumière de l'étoile. */
uniform vec4 uStar;
/** Masse du visiteur : position au sol (x, z), force. */
uniform vec3 uBall;
/** Deux planètes : positions au sol. */
uniform vec4 uPlanets;
uniform float uFoam;

float well(vec2 d, float m, float e) {
  return -m / sqrt(dot(d, d) + e * e);
}

float fabric(vec2 p) {
  float h = well(p, uStar.x, uStar.y);
  h += well(p - uBall.xy, uBall.z, 0.36);
  h += well(p - uPlanets.xy, 0.05, 0.16) + well(p - uPlanets.zw, 0.075, 0.2);
  if (uFoam > 0.001) {
    float t = uTime * 0.8;
    float a = noise(vec3(p * 1.15, t)) - 0.5;
    float b = noise(vec3(p * 2.9 + 7.0, t * 1.6)) - 0.5;
    float c = abs(noise(vec3(p * 6.5 - 3.0, t * 2.3)) - 0.5);
    h += uFoam * (a * 1.25 + b * 0.6 - c * 0.4);
  }
  return h;
}
`;

const SEAM = /* glsl */ `
/** x : position de la faille, y : irrégularité, z : éclat. */
uniform vec3 uSeam;
uniform vec2 uAxis;
/** Pénombre au centre, sous les équations. */
uniform float uShade;

float shade(vec2 ndc) {
  vec2 q = vec2(ndc.x * min(uAspect, 1.7) / 1.15, ndc.y / 0.42);
  return 1.0 - uShade * exp(-dot(q, q) * dot(q, q));
}

// Positif du côté de la relativité, négatif du côté quantique.
float seamField(vec2 ndc) {
  float s = uSeam.x - dot(ndc, uAxis);
  vec2 q = vec2(ndc.x * uAspect, ndc.y);
  float n = noise(vec3(q * 2.4, uTime * 0.45)) - 0.5;
  float m = noise(vec3(q * 7.0 + 11.0, uTime * 0.9)) - 0.5;
  float f = noise(vec3(q * 21.0 + 3.0, uTime * 1.7)) - 0.5;
  return s + (n + m * 0.42 + f * 0.16) * uSeam.y;
}
`;

/** Rendu du tissu, de son étoile et de ses astres : `relativity(ndc, px)`. À placer après COMMON et FABRIC. */
export const RELATIVITY = /* glsl */ `
uniform vec4 uOrbits;
uniform float uHeat;

const int MARCH = 110;

// Grille anticrénelée qui se fond en gris au loin au lieu de moirer (méthode de Ben Golus).
float grid(vec2 uv, vec2 w, float width) {
  vec2 drawn = clamp(w, vec2(width), vec2(0.5));
  vec2 aa = w * 1.5;
  vec2 d = 1.0 - abs(fract(uv) * 2.0 - 1.0);
  vec2 l = 1.0 - smoothstep(drawn - aa, drawn + aa, d);
  l *= clamp(width / drawn, 0.0, 1.0);
  l = mix(l, vec2(width), clamp(w * 2.0 - 1.0, 0.0, 1.0));
  return mix(l.x, 1.0, l.y);
}

float sphere(vec3 ro, vec3 rd, vec3 c, float r) {
  vec3 oc = ro - c;
  float b = dot(oc, rd);
  float h = b * b - dot(oc, oc) + r * r;
  return h < 0.0 ? 1e5 : -b - sqrt(h);
}

float trail(vec2 p, float r, float radius, float angle, float w) {
  float behind = fract((angle - atan(p.y, p.x)) / 6.2831853);
  float d = (r - radius) / w;
  return exp(-d * d) * pow(1.0 - behind, 4.0);
}

vec3 relativity(vec2 ndc, float px) {
  vec3 ro = uCamPos;
  vec3 rd = cameraRay(ndc);
  vec3 sun = blackbody(mix(5400.0, 9500.0, uHeat)) * uStar.w;
  vec3 starPos = vec3(0.0, fabric(vec2(0.0)) + uStar.z * 0.9, 0.0);

  // Relief du tissu : on avance le long du rayon, d'autant plus prudemment que la pente est forte.
  float top = uFoam * 1.2 + 0.01;
  float t = 1e5;
  if (rd.y < -1e-3 || ro.y < top) {
    float s = ro.y > top ? (ro.y - top) / -rd.y : 0.02;
    float last = s;
    float lastGap = 1.0;
    int count = min(uMaxSteps * 2 / 3, MARCH);
    for (int i = 0; i < MARCH; i++) {
      if (i >= count || s > 60.0) break;
      vec3 p = ro + rd * s;
      float gap = p.y - fabric(p.xz);
      if (gap < 0.0008 * s) {
        t = gap < 0.0 ? mix(last, s, lastGap / max(lastGap - gap, 1e-5)) : s;
        break;
      }
      last = s;
      lastGap = gap;
      vec2 b = p.xz - uBall.xy;
      float slope = uStar.x / (dot(p.xz, p.xz) + uStar.y * uStar.y) + uBall.z / (dot(b, b) + 0.13) + uFoam * 2.2;
      s += max(gap * 0.9 / sqrt(1.0 + slope * slope), 0.0025 * s);
      t = s;
    }
    if (t > 60.0) t = 1e5;
  }

  float ts = uStar.z > 0.01 ? sphere(ro, rd, starPos, uStar.z) : 1e5;
  float ballR = 0.08 + 0.46 * uBall.z;
  vec3 ballPos = vec3(uBall.x, fabric(uBall.xy) + ballR * 0.94, uBall.y);
  float tb = uBall.z > 0.02 ? sphere(ro, rd, ballPos, ballR) : 1e5;
  vec3 p1 = vec3(uPlanets.x, fabric(uPlanets.xy) + 0.085, uPlanets.y);
  vec3 p2 = vec3(uPlanets.z, fabric(uPlanets.zw) + 0.12, uPlanets.w);
  float t1 = sphere(ro, rd, p1, 0.085);
  float t2 = sphere(ro, rd, p2, 0.12);
  float body = min(min(tb, t1), t2);
  float hit = min(min(t, ts), body);

  vec3 col = vec3(0.0);
  if (hit > 9e4 || hit == t) col = sky(rd, px) * 0.85;

  if (hit == ts && ts < 9e4) {
    vec3 n = (ro + rd * ts - starPos) / uStar.z;
    float mu = max(dot(n, -rd), 0.0);
    float cells = noise(n * 9.0 + vec3(0.0, uTime * 0.12, 0.0)) * 0.6 + noise(n * 23.0 - uTime * 0.2) * 0.4;
    float spots = smoothstep(0.62, 0.8, fbm(n * 2.6 + 4.0));
    vec3 hot = blackbody(mix(2500.0, 6200.0, mu * (0.55 + 0.6 * cells)));
    col = hot * (0.3 + 1.0 * mu) * (0.45 + 1.15 * cells * cells) * (1.0 - 0.75 * spots) * (0.75 + 0.35 * uStar.w);
    col = mix(col, sun, uHeat);
  } else if (hit == body && body < 9e4) {
    bool mine = body == tb;
    vec3 c = mine ? ballPos : (body == t1 ? p1 : p2);
    float r = mine ? ballR : (body == t1 ? 0.085 : 0.12);
    vec3 n = (ro + rd * body - c) / r;
    vec3 l = normalize(starPos - c);
    float lit = max(dot(n, l), 0.0);
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    vec3 spin = vec3(n.x * cos(uTime * 0.3) + n.z * sin(uTime * 0.3), n.y, n.z * cos(uTime * 0.3) - n.x * sin(uTime * 0.3));
    vec3 albedo;
    if (mine) {
      float land = smoothstep(0.5, 0.58, fbm(spin * 2.3 + 2.0));
      float cloud = smoothstep(0.5, 0.75, fbm(spin * 3.4 + vec3(uTime * 0.05, 9.0, 0.0)));
      albedo = mix(mix(vec3(0.02, 0.10, 0.32), vec3(0.10, 0.17, 0.07), land), vec3(0.75), cloud * 0.8);
    } else albedo = body == t1 ? vec3(0.42, 0.24, 0.13) : mix(vec3(0.46, 0.36, 0.24), vec3(0.24, 0.17, 0.12), noise(vec3(spin.y * 9.0)));
    col = albedo * (sun * lit * 0.95 + vec3(0.012, 0.022, 0.05)) + vec3(0.12, 0.42, 1.0) * rim * (0.3 + 1.4 * lit) * (mine ? 1.0 : 0.25);
  } else if (t < 9e4) {
    vec3 p = ro + rd * t;
    float r = length(p.xz);
    float e = 0.012 + 0.0016 * t;
    float h = fabric(p.xz);
    vec3 n = normalize(vec3(h - fabric(p.xz + vec2(e, 0.0)), e, h - fabric(p.xz + vec2(0.0, e))));
    float facing = min(dot(n, rd), -0.02);
    vec3 dx = uCamRight * px * t;
    vec3 dy = uCamUp * px * t;
    vec2 w = abs((dx - rd * dot(n, dx) / facing).xz) + abs((dy - rd * dot(n, dy) / facing).xz);
    // Les mailles sont tirées vers la masse, comme une vraie toile tendue.
    float stretch = 1.0 + 0.2 * uStar.x / (r * r + 0.8 + uStar.y * uStar.y);
    vec2 b = p.xz - uBall.xy;
    vec2 q = p.xz * stretch + b * 0.16 * uBall.z / (dot(b, b) + 0.2);
    float fine = grid(q * 2.0, w * 2.0 * stretch, 0.021);
    float bold = grid(q * 0.5, w * 0.5 * stretch, 0.009);

    vec3 toStar = starPos - p;
    float d2 = dot(toStar, toStar);
    vec3 l = toStar / sqrt(d2);
    float diffuse = max(dot(n, l), 0.0);
    float gloss = pow(max(dot(reflect(rd, n), l), 0.0), 26.0);
    float depth = smoothstep(0.12, 1.75, -h);
    float near = 1.0 / (d2 * 0.55 + 0.35);
    float contact = 1.0 - 0.75 * exp(-dot(b, b) / (ballR * ballR * 1.6)) * step(0.02, uBall.z);

    vec3 cloth = vec3(0.0025, 0.006, 0.017) + vec3(0.004, 0.014, 0.04) * depth;
    cloth += sun * vec3(1.0, 0.66, 0.36) * (diffuse * 0.06 + gloss * 0.3) * near;
    vec3 thread = mix(vec3(0.02, 0.12, 0.52), vec3(0.16, 0.58, 1.0), depth) * (0.34 + 2.1 * depth);
    thread += sun * vec3(1.0, 0.6, 0.3) * 0.42 * near;
    // En fusionnant avec le monde quantique, le tissu chauffe et ses crêtes blanchissent.
    vec3 ember = blackbody(mix(1500.0, 5200.0, clamp(uHeat * 1.2 - r * 0.3, 0.0, 1.0))) * (0.34 + 3.0 * uHeat * exp(-r * 0.55));
    float crest = uFoam * smoothstep(-0.1, 0.55, h - well(p.xz, uStar.x, uStar.y));
    thread = mix(thread, ember, clamp(uHeat * (0.45 + crest) + 0.6 * uHeat * exp(-r * 0.35), 0.0, 1.0));
    cloth += vec3(1.0, 0.24, 0.05) * uHeat * uHeat * 0.035 * exp(-r * 0.75);
    thread *= 1.0 - 0.45 * uHeat * smoothstep(1.0, 6.0, r);

    vec3 surface = (cloth + thread * (fine * 0.5 + bold * 1.15)) * contact;
    float tw = max(0.022, (w.x + w.y) * 0.6);
    surface += vec3(1.0, 0.62, 0.3) * 1.1 * trail(p.xz, r, uOrbits.x, uOrbits.y, tw) * (1.0 - uHeat);
    surface += vec3(0.45, 0.75, 1.0) * 1.0 * trail(p.xz, r, uOrbits.z, uOrbits.w, tw) * (1.0 - uHeat);
    float fade = exp(-r * r / 210.0);
    col = mix(col, surface, fade * 0.97);
  }

  // Couronne de l'étoile : lumière diffusée le long du rayon jusqu'au premier obstacle.
  float along = clamp(dot(starPos - ro, rd), 0.0, min(hit, 80.0));
  float miss = length(ro + rd * along - starPos) / max(uStar.z, 0.2);
  col += sun * (0.05 / (miss * miss + 0.35) + 0.018 * exp(-miss * 0.7));
  return col;
}
`;

export const CONFLICT = /* glsl */ `${HEADER}${COMMON}
uniform float uPixels;
uniform vec2 uShiftA;
uniform vec2 uShiftB;
uniform vec3 uMeasure;
uniform float uFlash;
uniform float uBlast;
uniform float uVoid;
${FABRIC}${SEAM}${RELATIVITY}

vec3 quantum(vec2 ndc, float px) {
  vec3 rd = cameraRay(ndc);
  vec3 col = sky(rd.zxy, px) * 0.3 + vec3(0.0012, 0.0010, 0.0045);
  float along = max(dot(vec3(0.0, 0.25, 0.0) - uCamPos, rd), 0.0);
  vec3 near = uCamPos + rd * along - vec3(0.0, 0.25, 0.0);
  float d2 = dot(near, near);
  float calm = 1.0 - uMeasure.x;
  col += (vec3(0.004, 0.030, 0.052) * exp(-d2 * 0.42) + vec3(0.020, 0.006, 0.046) * exp(-d2 * 0.13)) * calm;
  // Horizon lumineux au ras de la mer de points.
  col += vec3(0.004, 0.009, 0.026) * exp(-abs(rd.y + 0.08) * 7.0);
  return col;
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;
  float px = 2.0 * uTanFov / uPixels;
  float s = seamField(ndc);
  vec3 col = vec3(0.0);
  if (uVoid < 0.995) {
    col = s > 0.0 ? relativity(ndc - uShiftA, px) : quantum(ndc - uShiftB, px);
    col *= 1.0 - uVoid;
  }
  if (uVoid > 0.0) col += sky(cameraRay(ndc), px) * 0.55 * uVoid;

  // Faille : filet blanc très fin, halo froid d'un côté, chaud de l'autre.
  if (uSeam.z > 0.0) {
    float a = abs(s);
    float line = 0.0035 / (a + 0.0022);
    vec3 halo = s > 0.0 ? vec3(0.10, 0.42, 1.0) : vec3(0.42, 0.20, 1.0);
    float flow = 0.55 + 0.9 * noise(vec3(ndc.x * uAspect * 3.0, ndc.y * 5.0 - uTime * 1.4, uTime * 0.3));
    col += uSeam.z * flow * (vec3(0.8, 0.93, 1.0) * line * exp(-a * 26.0) * 1.5 + halo * 0.11 * exp(-a * 8.0));
  }

  col *= shade(ndc);

  // Éclair central, puis onde de choc.
  vec2 c = vec2(ndc.x * uAspect, ndc.y);
  float r = length(c);
  if (uFlash > 0.0) {
    // Sur un écran étroit, l'éclair rétrécit pour ne jamais blanchir toute l'image.
    float q = r / clamp(uAspect, 0.5, 1.0);
    col += uFlash * vec3(1.0, 0.72, 0.42) * (0.075 * uFlash / (q * q * q + 0.006) + 0.05 * uFlash);
    float ray = noise(vec3(normalize(c + 1e-4) * 6.0, uTime * 0.4));
    col += uFlash * vec3(1.0, 0.8, 0.6) * pow(ray, 5.0) * 4.0 * uFlash * exp(-q * 1.6);
  }
  if (uBlast > 0.0 && uBlast < 1.0) {
    // Front net vers l'extérieur, traînée vers l'intérieur.
    float front = r - uBlast * 3.6;
    float wake = front > 0.0 ? exp(-front * 60.0) : exp(front * (16.0 - 9.0 * uBlast));
    col += vec3(1.0, 0.5, 0.22) * wake * 1.5 * pow(1.0 - uBlast, 2.2);
  }
  writeColor(col);
}
`;

const POINTS_VERTEX = /* glsl */ `${HEADER}
layout(location = 0) in vec4 aFirst;
layout(location = 1) in vec4 aSecond;
layout(location = 2) in vec4 aSeed;
out vec3 vColor;

uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uTanFov;
uniform float uAspect;
uniform float uViewShift;
uniform float uTime;
uniform float uPixels;
uniform vec2 uJitter;
uniform vec2 uShiftB;
/** Passage d'une orbitale à l'autre. */
uniform float uState;
/** x : effondrement de l'onde, y : nombre de mesures, z : âge de la dernière. */
uniform vec3 uMeasure;
uniform vec3 uFound;
/** Curseur du visiteur au sol (x, z) et force de la ride. */
uniform vec3 uTouch;
uniform float uSwirl;
uniform float uMerge;
uniform float uBlast;
uniform float uInfinity;
uniform float uQuantum;
${NOISE}
${FABRIC}${SEAM}

const float TAU = 6.2831853;

float stagger(float x, float seed) {
  return smoothstep(seed * 0.6, seed * 0.6 + 0.4, x);
}

vec2 source(vec2 p, vec2 from, float k, float w) {
  float d = length(p - from);
  float a = d * k - uTime * w;
  return vec2(cos(a), sin(a)) / sqrt(1.0 + d * 0.9);
}

void main() {
  bool sea = aFirst.w > 1.5;
  vec3 pos;
  vec3 color;
  float light;
  float size;
  float id = float(gl_VertexID);

  if (sea) {
    // Deux ondes qui interfèrent : les points s'allument là où la probabilité est forte.
    vec2 g = aFirst.xz;
    vec2 psi = source(g, vec2(-2.4, 0.6), 3.3, 2.4) + source(g, vec2(2.4, 0.6), 3.3, 2.4);
    if (uTouch.z > 0.01) psi += source(g, uTouch.xy, 6.0, 6.5) * uTouch.z * exp(-length(g - uTouch.xy) * 0.45) * 1.7;
    float chance = dot(psi, psi);
    float slot = floor(uTime * 4.0 + aSeed.x * 7.0);
    float on = step(hash(vec3(aSeed.y * 91.0, aSeed.z * 57.0, slot * 0.37)), chance * 0.55);
    pos = vec3(g.x, -2.25 + psi.x * 0.2, g.y);
    float hue = 0.5 + 0.5 * psi.y / (length(psi) + 0.05);
    color = mix(vec3(0.02, 0.62, 1.0), vec3(0.42, 0.16, 1.0), hue);
    light = (0.03 + 0.3 * chance) * (0.3 + 1.5 * on) * exp(-dot(g, g) / 150.0) * 0.55;
    size = 0.017 + 0.014 * on;
  } else {
    // Chaque point s'éteint puis réapparaît ailleurs : l'orbitale est de révolution, un angle tiré au sort suffit.
    float life = uTime * (0.22 + 0.35 * aSeed.x) + aSeed.y * 9.0;
    float cycle = floor(life);
    float glow = pow(sin(3.14159 * fract(life)), 0.7);
    float k = stagger(uState, aSeed.z);
    vec4 q = k < 0.5 ? aFirst : aSecond;
    glow *= abs(2.0 * k - 1.0);
    float turn = hash(vec3(aSeed.xy * 53.0, cycle * 0.71)) * TAU;
    pos = vec3(q.x * cos(turn) + q.z * sin(turn), q.y, q.z * cos(turn) - q.x * sin(turn));
    // Orbitale inclinée, en lente précession.
    float lean = 0.42;
    pos = vec3(pos.x * cos(lean) - pos.y * sin(lean), pos.x * sin(lean) + pos.y * cos(lean), pos.z);
    float yaw = uTime * 0.16;
    pos = vec3(pos.x * cos(yaw) + pos.z * sin(yaw), pos.y + 0.25, pos.z * cos(yaw) - pos.x * sin(yaw));
    color = q.w > 0.0 ? vec3(0.03, 0.66, 1.0) : vec3(0.95, 0.12, 0.72);
    color = mix(color, vec3(0.9), 0.25 * pow(aSeed.w, 6.0));
    light = glow * (0.11 + 1.1 * pow(aSeed.w, 14.0));
    size = 0.0125 + 0.02 * pow(aSeed.w, 14.0);

    // Mesure : toute l'onde se réduit à un point, puis se redéploie.
    float shrink = stagger(uMeasure.x, aSeed.x * 0.7);
    vec3 spark = normalize(vec3(hash(aSeed.xyz * 71.0), hash(aSeed.yzx * 37.0), hash(aSeed.zxy * 19.0)) - 0.5);
    float far = hash(aSeed.wzy * 91.0);
    pos = mix(pos, uFound + spark * (0.045 * far + 0.55 * pow(far, 14.0)), shrink);
    color = mix(color, vec3(1.0, 0.93, 0.8), shrink);
    light = mix(light, 0.016 * glow, shrink);
    size = mix(size, 0.0125, shrink);
  }
  light *= uQuantum;

  // Fusion : tout est aspiré en spirale sur le tissu.
  float w = stagger(uSwirl, aSeed.y);
  if (w > 0.0) {
    float fall = fract(aSeed.x - uTime * (0.045 + 0.05 * aSeed.z));
    float r = 0.24 + 8.5 * pow(fall, 1.35);
    float a = aSeed.y * TAU + 3.2 * log(r) + uTime * 0.35 + 0.8 * aSeed.w;
    vec2 g = r * vec2(cos(a), sin(a));
    vec3 swirl = vec3(g.x, fabric(g) + 0.03 + 0.55 * pow(aSeed.z, 5.0), g.y);
    pos = mix(pos, swirl, w);
    vec3 hot = blackbody(mix(9500.0, 1700.0, sqrt(clamp(r / 6.0, 0.0, 1.0))));
    color = mix(color, hot, w * 0.92);
    light = mix(light, 0.75 * smoothstep(0.0, 0.08, fall) * smoothstep(1.0, 0.7, fall) * (0.1 + 0.9 * pow(aSeed.w, 14.0)) * smoothstep(0.2, 1.6, r), w);
    size = mix(size, 0.012 + 0.014 * pow(aSeed.w, 12.0), w);
  }

  // Explosion : chaque point part dans une direction, vite puis freiné.
  if (uBlast > 0.0) {
    float z = aSeed.x * 2.0 - 1.0;
    float a = aSeed.y * TAU;
    vec3 dir = vec3(sqrt(1.0 - z * z) * vec2(cos(a), sin(a)), z).xzy;
    float speed = 2.6 + 15.0 * pow(aSeed.z, 1.8);
    float travel = 1.0 - pow(1.0 - uBlast, 3.0);
    vec3 fly = vec3(0.0, -0.4, 0.0) + dir * (speed * travel + 0.05 * uTime * aSeed.w);
    float leave = smoothstep(0.0, 0.1, uBlast);
    pos = mix(pos, fly, leave);
    float cool = clamp(uBlast * 1.15 + 0.25 * aSeed.w, 0.0, 1.0);
    color = mix(color, blackbody(mix(6800.0, mix(1500.0, 3600.0, aSeed.x * aSeed.x), cool)), leave);
    light = mix(light, (1.2 - 0.9 * uBlast) * (0.1 + 1.5 * pow(aSeed.w, 10.0)), leave);
    size = mix(size, 0.013 + 0.02 * pow(aSeed.w, 10.0), leave);
  }

  // Les débris dessinent le signe infini, face à la caméra.
  float formed = aSeed.w < 0.78 ? stagger(uInfinity, aSeed.x) : 0.0;
  if (formed > 0.0) {
    float a = aSeed.y * TAU + uTime * (0.05 + 0.09 * aSeed.z);
    float s = sin(a);
    vec2 curve = vec2(cos(a), s * cos(a)) / (1.0 + s * s);
    float tube = 0.01 + 0.13 * pow(aSeed.z, 2.6);
    float spin = aSeed.x * TAU + uTime * 0.6;
    vec3 off = tube * vec3(cos(spin), sin(spin), cos(spin * 1.7));
    const float D = 9.0;
    float scale = D * uTanFov * min(uAspect * 0.62, 1.0);
    vec3 shape = uCamPos + uCamForward * (D + off.z * scale)
      + uCamRight * (curve.x + off.x) * scale + uCamUp * ((curve.y + off.y) * scale - 2.0 * uViewShift * D * uTanFov);
    pos = mix(pos, shape, formed);
    vec3 tint = mix(vec3(1.0, 0.36, 0.12), vec3(0.16, 0.52, 1.0), smoothstep(-0.75, 0.75, curve.x));
    color = mix(color, mix(tint, vec3(1.0, 0.95, 0.9), 0.35 * pow(1.0 - aSeed.z, 3.0)), formed);
    light = mix(light, 0.09 + 0.34 * pow(1.0 - aSeed.z, 3.0), formed);
    size = mix(size, 0.0125, formed);
  }

  // Impacts des mesures passées : ils restent, et finissent par dessiner l'orbitale.
  if (!sea && id < uMeasure.y && uSwirl < 0.02 && uBlast <= 0.0) {
    vec4 q = aFirst;
    float lean = 0.42;
    pos = vec3(q.x * cos(lean) - q.y * sin(lean), q.x * sin(lean) + q.y * cos(lean), q.z);
    float yaw = uTime * 0.16;
    pos = vec3(pos.x * cos(yaw) + pos.z * sin(yaw), pos.y + 0.25, pos.z * cos(yaw) - pos.x * sin(yaw));
    color = vec3(1.0, 0.82, 0.45);
    light = 1.7 * uQuantum * (1.0 - smoothstep(0.0, 0.3, uState));
    size = 0.055;
  }

  vec3 v = pos - uCamPos;
  float depth = dot(v, uCamForward);
  vec2 ndc = vec2(dot(v, uCamRight) / uAspect, dot(v, uCamUp)) / (max(depth, 0.05) * uTanFov) - vec2(0.0, 2.0 * uViewShift);
  ndc += uShiftB * (1.0 - max(w, max(formed, smoothstep(0.0, 0.1, uBlast)))) - uJitter;

  float visible = mix(smoothstep(0.0, 0.03, -seamField(ndc)), 1.0, uMerge);
  float pixels = size * uPixels / (max(depth, 0.05) * uTanFov);
  // Un point plus fin qu'un pixel perd de la lumière au lieu de scintiller.
  float drawn = clamp(pixels, 1.6, 46.0);
  light *= min(1.0, pixels * pixels / (drawn * drawn)) * shade(ndc);
  gl_PointSize = drawn * 1.6;
  vColor = color * light * visible * smoothstep(0.25, 0.9, depth);
  gl_Position = vec4(ndc, 0.0, 1.0);
  if (depth < 0.25 || light * visible < 0.0015) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

/** Point lumineux doux. */
export const POINTS_FRAGMENT = /* glsl */ `${HEADER}
in vec3 vColor;
out vec4 outColor;
uniform float uWeight;
void main() {
  float d = length(gl_PointCoord * 2.0 - 1.0);
  if (d > 1.0) discard;
  outColor = vec4(vColor * exp(-d * d * 3.6) * (1.0 - d) * 1.9 * uWeight, 0.0);
}
`;

const ORBITAL_SCALE = 0.069;

/** Points de l'orbitale d'abord (les premiers servent d'impacts de mesure), mer de points ensuite. */
export function conflictPoints(cloud: number, sea: number, seed = 20261229): PointsLayer {
  const random = seeded(seed);
  const side = Math.round(Math.sqrt(sea));
  const count = cloud + side * side;
  const data = new Float32Array(count * 12);
  const first = orbitalSampler(4, 3, random);
  const second = orbitalSampler(4, 2, random);
  let o = 0;
  const push = (...values: number[]) => values.forEach((v) => (data[o++] = v));
  for (let i = 0; i < cloud; i++) {
    for (const pick of [first, second]) {
      const [x, y, z, sign] = pick();
      push(x * ORBITAL_SCALE, y * ORBITAL_SCALE, z * ORBITAL_SCALE, sign);
    }
    push(random(), random(), random(), random());
  }
  const extent = 26;
  for (let i = 0; i < side; i++) {
    for (let j = 0; j < side; j++) {
      // Maille plus serrée au centre qu'au bord.
      const place = (k: number) => {
        const u = ((k + 0.5 + (random() - 0.5) * 0.35) / side) * 2 - 1;
        return (Math.sign(u) * Math.pow(Math.abs(u), 1.35) * extent) / 2;
      };
      push(place(i), 0, place(j), 2, 0, 0, 0, 2, random(), random(), random(), random());
    }
  }
  return { vertex: POINTS_VERTEX, fragment: POINTS_FRAGMENT, count, data, layout: [4, 4, 4] };
}

/** Résultat de la mesure n° index : un point tiré selon |ψ|², avant précession. */
export function measuredPosition(layer: PointsLayer, index: number): [number, number, number] {
  const o = index * 12;
  return [layer.data[o], layer.data[o + 1], layer.data[o + 2]];
}
