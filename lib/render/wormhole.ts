import { COMMON, HEADER } from "./glsl";

// Trou de ver d'Ellis : ds² = -dt² + dl² + (l² + b²) dΩ². La coordonnée l est positive de notre côté et
// négative de l'autre. Chaque rayon reste dans un plan : on suit l et l'angle φ, puis on lit le ciel du
// côté où le rayon ressort. Même famille de calcul que James, von Tunzelmann, Franklin et Thorne (2015).
export const WORMHOLE = /* glsl */ `${HEADER}${COMMON}
uniform float uThroat;
/** Position de la caméra le long du trou de ver (négative : de l'autre côté). */
uniform float uCamL;

const int MAX_STEPS = 220;

vec3 otherSky(vec3 d, float px) {
  vec3 col = sky(d.yzx, px) * vec3(0.85, 1.0, 1.1);
  float a = fbm(d * 2.1 + 23.0);
  float b = fbm(d * 3.7 + vec3(4.0, 9.0, 2.0));
  col += vec3(0.006, 0.075, 0.085) * smoothstep(0.42, 0.85, a) * (0.4 + b);
  col += vec3(0.16, 0.035, 0.09) * pow(b, 3.5) * smoothstep(0.3, 0.7, a);
  col += vec3(0.20, 0.13, 0.05) * pow(max(dot(d, vec3(0.267, 0.535, 0.802)), 0.0), 40.0);
  return col;
}

Trace traceRay(vec2 ndc) {
  vec3 dir = cameraRay(ndc);
  vec3 n = normalize(uCamPos);
  float l = uCamL;
  // De l'autre côté, l'extérieur correspond à l décroissant.
  float side = l >= 0.0 ? 1.0 : -1.0;
  float outward = dot(dir, n);
  vec3 t = dir - outward * n;
  float s = length(t);
  t = s > 1e-5 ? t / s : vec3(0.0);
  float b2 = uThroat * uThroat;
  float momentum = sqrt(l * l + b2) * s;
  float pl = outward * side;
  float phi = 0.0;

  for (int i = 0; i < MAX_STEPS; i++) {
    float r2 = l * l + b2;
    if (i >= uMaxSteps || (r2 > 900.0 * b2 && l * pl > 0.0)) break;
    float dt = 0.07 * sqrt(r2);
    float acc = momentum * momentum * l / (r2 * r2);
    float plm = pl + 0.5 * dt * acc;
    float lm = l + 0.5 * dt * pl;
    float rm2 = lm * lm + b2;
    l += dt * plm;
    pl += dt * momentum * momentum * lm / (rm2 * rm2);
    phi += dt * momentum / rm2;
  }

  float r = sqrt(l * l + b2);
  float exitSide = l >= 0.0 ? 1.0 : -1.0;
  vec3 er = cos(phi) * n + sin(phi) * t;
  vec3 ep = -sin(phi) * n + cos(phi) * t;
  Trace result;
  result.light = vec3(0.0);
  result.dir = normalize(er * pl * exitSide + ep * momentum / r);
  // through sert ici à dire de quel côté le rayon ressort.
  result.through = exitSide;
  result.critical = phi > 3.3;
  return result;
}

vec3 look(Trace t, float px) {
  return t.through > 0.0 ? sky(t.dir, px) * 1.5 : otherSky(t.dir, px) * 1.5;
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;
  Trace first = traceRay(ndc);
  float px = min(length(fwidth(first.dir)), 0.05);
  vec2 pixel = fwidth(vUv) * 2.0;
  vec3 col = look(first, px);
  if (first.critical) {
    for (int i = 0; i < EXTRA_SAMPLES; i++) col += look(traceRay(ndc + extraJitter(i) * pixel), px);
    col /= float(EXTRA_SAMPLES + 1);
  }
  writeColor(col);
}
`;
