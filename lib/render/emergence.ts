import { gaussian, seeded } from "@/lib/random";
import type { Weave } from "@/lib/weave";
import { FABRIC, RELATIVITY } from "./conflict";
import type { PointsLayer } from "./engine";
import { COMMON, HEADER, NOISE } from "./glsl";

// Section « Émergence » et laboratoire : les mêmes points sont d'abord les molécules d'un gaz, puis les nœuds
// et les liens d'un réseau, et enfin les fils du tissu vu dans la section « Conflit ».

/** Dégradé d'une caméra thermique (approximation polynomiale de la palette « inferno », M. Zucker). */
const INFERNO = /* glsl */ `
vec3 inferno(float t) {
  t = clamp(t, 0.0, 1.0);
  const vec3 c0 = vec3(0.00021894, 0.00165100, -0.01948090);
  const vec3 c1 = vec3(0.10651342, 0.56395644, 3.93271239);
  const vec3 c2 = vec3(11.60249308, -3.97285397, -15.94239411);
  const vec3 c3 = vec3(-41.70399613, 17.43639888, 44.35414520);
  const vec3 c4 = vec3(77.16293570, -33.40235894, -81.80730926);
  const vec3 c5 = vec3(-71.31942824, 32.62606426, 73.20951986);
  const vec3 c6 = vec3(25.13112622, -12.24266895, -23.07032500);
  vec3 c = c0 + t * (c1 + t * (c2 + t * (c3 + t * (c4 + t * (c5 + t * c6)))));
  return pow(max(c, 0.0), vec3(2.2));
}
`;

export const EMERGENCE = /* glsl */ `${HEADER}${COMMON}
uniform float uPixels;
uniform vec2 uShiftA;
/** Image thermique : présence, puis agrandissement pendant la plongée. */
uniform float uThermal;
uniform float uZoom;
/** Chaleur moyenne affichée, de 0 à 1. */
uniform float uWarmth;
/** Main du visiteur : position à l'écran, force. */
uniform vec3 uHand;
/** Part du tissu lisse, une fois les fils tissés. */
uniform float uSmooth;
${FABRIC}${RELATIVITY}${INFERNO}

float heatField(vec2 q) {
  // Volutes d'air chaud qui montent lentement.
  vec3 p = vec3(q * 0.85 - vec2(0.0, uTime * 0.05), uTime * 0.045);
  vec2 warp = vec2(fbm(p + 3.1), fbm(p + 19.7)) - 0.47;
  return fbm(vec3(q * 0.8 + warp * 2.4 - vec2(0.0, uTime * 0.07), uTime * 0.05 + 8.0));
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;
  float px = 2.0 * uTanFov / uPixels;
  vec3 col = sky(cameraRay(ndc), px) * 0.6;
  if (uSmooth > 0.003) col = mix(col, relativity(ndc - uShiftA, px), uSmooth);

  if (uThermal > 0.002) {
    vec2 q = vec2(ndc.x * uAspect, ndc.y);
    float field = heatField(q * uZoom + 4.0);
    vec2 hand = q - vec2(uHand.x * uAspect, uHand.y);
    float touch = uHand.z * exp(-dot(hand, hand) * 9.0);
    float t = 0.1 + uWarmth * 0.36 + (field - 0.47) * 1.35 + touch * 0.42;
    // L'image se défait en grains : c'est là qu'apparaissent les molécules.
    float grain = noise(vec3(q * 34.0, 2.0)) * 0.55 + noise(vec3(q * 90.0, 7.0)) * 0.45;
    float mask = smoothstep(grain - 0.12, grain + 0.12, uThermal * 1.24 - 0.12);
    col = mix(col, inferno(t) * 0.85, mask);
  }
  writeColor(col);
}
`;

const WEAVE_VERTEX = /* glsl */ `${HEADER}
/** Place de départ dans le gaz (0 à 1) ; w : importance du point. */
layout(location = 0) in vec4 aGas;
/** Vitesse tirée selon la loi de Maxwell-Boltzmann ; w : graine. */
layout(location = 1) in vec4 aVelocity;
/** Nœuds de départ et d'arrivée du lien, en mailles du tissu. */
layout(location = 2) in vec4 aLink;
/** x : position le long du lien, y : seuil du lien (négatif pour un nœud), z : niveau où le nœud se détache, w : fragment. */
layout(location = 3) in vec4 aBond;
out vec3 vColor;
/** 1 : atome solide, éclairé ; 0 : point lumineux. */
out float vBall;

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
uniform vec2 uShiftA;
/** Distance parcourue par une molécule de vitesse 1. */
uniform float uTravel;
/** Vitesse d'agitation, 1 à température ambiante. */
uniform float uKick;
uniform float uGasLight;
/** Les molécules deviennent des nœuds, les liens poussent, le réseau se déplie. */
uniform float uFreeze;
uniform float uGrow;
uniform float uWeave;
/** Intrication restante, de 0 à 1. */
uniform float uBond;
uniform float uThreads;
uniform float uFocus;
uniform float uBlur;
${NOISE}${FABRIC}${INFERNO}

const vec3 ROOM = vec3(10.0, 5.6, 10.0);
const float SPAN = 12.5;

float ease(float x) {
  return x * x * (3.0 - 2.0 * x);
}

float stagger(float x, float seed) {
  return smoothstep(seed * 0.6, seed * 0.6 + 0.4, x);
}

// Pelote froissée : les voisins restent voisins, mais aucune forme lisse n'apparaît.
vec3 crumple(vec2 g) {
  vec3 q = vec3(g * 0.3, uTime * 0.035);
  vec3 p = vec3(noise(q + 3.1), noise(q + 17.7), noise(q + 29.3)) - 0.5;
  vec3 f = vec3(g * 1.7, uTime * 0.05);
  p = p * 7.2 + (vec3(noise(f + 5.0), noise(f + 41.0), noise(f + 63.0)) - 0.5) * 1.5;
  return p + vec3(0.0, 0.1, 0.0);
}

// Place du nœud sur le tissu tendu : inverse de la déformation des mailles dessinée par relativity().
vec3 lattice(vec2 g) {
  vec2 p = g;
  for (int i = 0; i < 4; i++) {
    float r2 = dot(p, p);
    float stretch = 1.0 + 0.2 * uStar.x / (r2 + 0.8 + uStar.y * uStar.y);
    vec2 b = p - uBall.xy;
    float pull = 0.16 * uBall.z / (dot(b, b) + 0.2);
    p = (g + uBall.xy * pull) / (stretch + pull);
  }
  return vec3(p.x, fabric(p), p.y);
}

vec3 node(vec2 g, float seed) {
  float w = ease(stagger(uWeave, clamp(length(g) / 15.0, 0.0, 1.0)));
  vec3 p = w < 0.001 ? crumple(g) : (w > 0.999 ? lattice(g) : mix(crumple(g), lattice(g), w));
  // Un fragment qui a perdu ses liens part à la dérive d'un seul bloc.
  float lost = smoothstep(0.0, 0.3, aBond.z - uBond);
  if (lost > 0.0) {
    float a = aBond.w * 6.2831853 * 7.0;
    float lift = fract(aBond.w * 91.7) - 0.42;
    vec3 away = vec3(cos(a) * 0.8, lift * 2.6, sin(a) * 0.8) + vec3(g.x, 0.0, g.y) * 0.09;
    p += away * lost * (0.9 + 1.3 * fract(aBond.w * 37.3));
    p.y += lost * 0.12 * sin(uTime * 0.7 + aBond.w * 40.0);
  }
  float fray = smoothstep(0.42, 0.0, uBond);
  if (fray > 0.0) p += (vec3(hash(vec3(g, 1.3)), hash(vec3(g, 5.9)), hash(vec3(g, 9.1))) - 0.5) * vec3(3.4, 3.0, 3.4) * fray;
  return p;
}

void main() {
  float seed = aVelocity.w;
  bool isNode = aBond.y < 0.0;

  // Gaz : trajectoires en ligne droite, avec rebond sur les parois de la boîte.
  vec3 start = aGas.xyz * 4.0 * ROOM;
  vec3 gas = abs(mod(start + aVelocity.xyz * uTravel, 4.0 * ROOM) - 2.0 * ROOM) - ROOM;
  float speed = length(aVelocity.xyz) * uKick;
  vec3 warm = inferno(clamp(0.2 + speed * 0.24, 0.0, 0.95));
  // L'air est fait de molécules à deux atomes : les points vont par paires, qui tournent sur elles-mêmes.
  float solidAtom = step(0.962, aGas.w);
  float turn = aGas.w * 900.0 + uTravel * (1.2 + 2.0 * fract(aGas.w * 71.0));
  float tip = fract(aGas.w * 37.0) * 3.0;
  float side = (gl_VertexID & 1) == 0 ? 1.0 : -1.0;
  gas += side * 0.085 * vec3(cos(turn) * cos(tip), sin(turn), cos(turn) * sin(tip));
  float gasLight = uGasLight * mix(0.022, 0.85, solidAtom) * (0.55 + 0.3 * speed);
  float gasSize = mix(0.011, 0.17, solidAtom);

  float solid = stagger(uFreeze, seed);
  vec3 pos = gas;
  vec3 color = warm;
  float light = gasLight;
  float size = gasSize;

  if (solid > 0.0) {
    float grown = isNode ? 0.0 : stagger(uGrow, fract(aBond.y * 7.31));
    float t = mix(step(0.5, aBond.x), aBond.x, ease(grown));
    vec3 a = node(aLink.xy, seed);
    vec3 b = isNode ? a : node(aLink.zw, seed);
    vec3 net = mix(a, b, t);
    float flat_ = ease(clamp(uWeave * 1.4 - 0.4 * length(aLink.xy) / 15.0, 0.0, 1.0));
    // Lien détendu tant que le réseau n'est pas tissé.
    if (!isNode && flat_ < 0.99) {
      vec3 sag = vec3(hash(vec3(aBond.y * 91.0, 1.0, 2.0)), hash(vec3(aBond.y * 57.0, 3.0, 4.0)), hash(vec3(aBond.y * 33.0, 5.0, 6.0))) - 0.5;
      net += sag * sin(3.14159 * t) * 0.35 * (1.0 - flat_) * (1.0 + 0.4 * sin(uTime * 1.3 + aBond.y * 60.0));
    }

    float r2 = dot(aLink.xy, aLink.xy);
    vec3 cold = vec3(0.10, 0.52, 1.0);
    vec3 violet = vec3(0.55, 0.16, 1.0);
    vec3 tint = mix(violet, vec3(0.05, 0.62, 1.0), smoothstep(0.25, 0.75, hash(vec3(aLink.xy * 3.0, 2.0))));
    vec3 near = vec3(1.0, 0.62, 0.3) * uStar.w * 0.24 / (r2 * 0.55 + 0.6);
    vec3 netColor = mix(tint, cold, flat_) + near * flat_ * step(0.05, uStar.z);
    float netLight;
    float netSize;
    if (isNode) {
      float pulse = 0.75 + 0.25 * sin(uTime * 1.7 + seed * 40.0);
      float star = pow(fract(seed * 17.3), 5.0);
      netLight = mix(0.4 + 1.3 * star, 0.42, flat_) * pulse;
      netSize = mix(0.026 + 0.03 * star, 0.024, flat_);
      netColor = mix(netColor, vec3(0.9, 0.95, 1.0), 0.35);
    } else {
      // Une lueur parcourt chaque lien ; un lien coupé s'éteint d'un coup.
      float run = fract(t - uTime * (0.25 + 0.3 * fract(aBond.y * 13.7)) + aBond.y * 9.0);
      float flow = 0.5 + 1.6 * pow(run, 10.0);
      float alive = smoothstep(aBond.y - 0.004, aBond.y + 0.012, uBond);
      float snap = exp(-pow((uBond - aBond.y) * 60.0, 2.0)) * step(uBond, 0.999);
      netLight = (mix(0.3, 0.13, flat_) * flow + 0.5 * snap) * alive * (0.2 + 0.8 * grown);
      netSize = 0.0135;
      netColor = mix(netColor, vec3(1.0, 0.9, 0.75), 0.7 * snap);
    }
    netLight *= mix(1.0, exp(-r2 / 90.0), flat_) * uThreads;
    // Chaque molécule file vers sa place en ralentissant.
    float k = ease(solid);
    pos = mix(gas, net, k);
    color = mix(warm, netColor, k);
    light = mix(gasLight, netLight, k);
    size = mix(gasSize, netSize, smoothstep(0.0, 0.45, k));
    solidAtom *= 1.0 - smoothstep(0.0, 0.35, k);
  }

  vec3 v = pos - uCamPos;
  float depth = dot(v, uCamForward);
  float safe = max(depth, 0.05);
  vec2 ndc = vec2(dot(v, uCamRight) / uAspect, dot(v, uCamUp)) / (safe * uTanFov) - vec2(0.0, 2.0 * uViewShift);
  ndc += uShiftA * ease(solid) - uJitter;

  // Profondeur de champ : hors de la zone nette, le point s'étale et perd en intensité.
  float blur = uBlur * max(abs(safe - uFocus) - 1.6, 0.0) / safe;
  float wide = size + blur * 0.06 * (1.0 - 0.8 * ease(solid));
  vBall = solidAtom * exp(-blur * 1.5);
  // Les molécules lointaines se perdent dans la brume.
  light *= mix(1.0, exp(-max(safe - 5.0, 0.0) * 0.17), solidAtom);
  light *= (size * size) / (wide * wide) * (1.0 + blur * 2.0);
  float pixels = wide * uPixels / (safe * uTanFov);
  float drawn = clamp(pixels, 1.6, 90.0);
  light *= min(1.0, pixels * pixels / (drawn * drawn));
  gl_PointSize = drawn * 1.6;
  vColor = color * light * smoothstep(0.35, 1.2, depth);
  gl_Position = vec4(ndc, 0.0, 1.0);
  if (depth < 0.35 || light < 0.0012) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

const WEAVE_FRAGMENT = /* glsl */ `${HEADER}
in vec3 vColor;
in float vBall;
out vec4 outColor;
uniform float uWeight;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = length(q);
  if (d > 1.0) discard;
  float glow = exp(-d * d * 3.6) * (1.0 - d) * 1.9;
  float ball = 0.0;
  if (vBall > 0.01) {
    float r = d * 1.6;
    if (r < 1.0) {
      vec3 n = vec3(q.x * 1.6, -q.y * 1.6, sqrt(1.0 - r * r));
      vec3 l = vec3(-0.45, 0.62, 0.64);
      float lit = max(dot(n, l), 0.0);
      ball = (0.09 + 0.75 * lit + 1.6 * pow(lit, 24.0) + 0.25 * pow(1.0 - n.z, 3.0)) * smoothstep(1.0, 0.9, r);
    }
    ball += 0.06 * glow;
  }
  outColor = vec4(vColor * mix(glow, ball, vBall) * uWeight, 0.0);
}
`;

/** Distance entre deux nœuds voisins : celle des mailles fines dessinées par le tissu. */
const MESH = 0.5;

export function weavePoints(weave: Weave, perLink: number, seed = 20261229): PointsLayer {
  const random = seeded(seed);
  const { side, links, threshold, detach, shard } = weave;
  const nodes = side * side;
  const count = nodes + threshold.length * perLink;
  const data = new Float32Array(count * 16);
  const place = (n: number): [number, number] => [(Math.floor(n / side) - (side - 1) / 2) * MESH, ((n % side) - (side - 1) / 2) * MESH];
  let o = 0;
  const push = (a: number, b: number, t: number, level: number) => {
    // Deux points consécutifs forment une molécule : même place, même vitesse.
    if ((o / 16) % 2 === 1) data.copyWithin(o, o - 16, o - 9);
    else {
      data.set([random(), random(), random(), random()], o);
      data.set([gaussian(random), gaussian(random), gaussian(random)], o + 4);
    }
    data[o + 7] = random();
    data.set([...place(a), ...place(b)], o + 8);
    data.set([t, level, detach[a], shard[a]], o + 12);
    o += 16;
  };
  for (let n = 0; n < nodes; n++) push(n, n, 0, -1);
  threshold.forEach((level, i) => {
    for (let k = 0; k < perLink; k++) push(links[i * 2], links[i * 2 + 1], (k + 0.5) / perLink, level);
  });
  return { vertex: WEAVE_VERTEX, fragment: WEAVE_FRAGMENT, count, data, layout: [4, 4, 4, 4] };
}
