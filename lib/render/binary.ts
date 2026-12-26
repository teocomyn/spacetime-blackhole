import { COMMON, HEADER } from "./glsl";

// Deux trous noirs en orbite devant le ciel. Il n'existe pas de solution exacte simple : les déviations
// des deux trous noirs sont additionnées, ce qui est une approximation annoncée comme telle dans la page.
// Unités : le rayon de l'horizon du trou noir final vaut 1.
export const BINARY = /* glsl */ `${HEADER}${COMMON}
uniform vec3 uHole1;
uniform vec3 uHole2;
uniform float uR1;
uniform float uR2;
uniform float uWave;
uniform float uWavePhase;

const int MAX_STEPS = 220;

void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;
  vec3 v = cameraRay(ndc);
  vec3 p = uCamPos;
  float r0 = length(p);
  bool escaped = false;

  for (int i = 0; i < MAX_STEPS; i++) {
    if (i >= uMaxSteps) break;
    vec3 d1 = p - uHole1;
    vec3 d2 = p - uHole2;
    float s1 = length(d1);
    float s2 = length(d2);
    if (s1 < uR1 || (uR2 > 0.0 && s2 < uR2)) break;
    float r = length(p);
    if (r > r0 * 1.02 && dot(p, v) > 0.0) { escaped = true; break; }
    float near = min(s1, uR2 > 0.0 ? s2 : s1);
    float dt = clamp(0.06 * near, 0.012, 1.6);

    vec3 h1 = cross(d1, v);
    vec3 acc = -1.5 * uR1 * dot(h1, h1) * d1 / (s1 * s1 * s1 * s1 * s1);
    if (uR2 > 0.0) {
      vec3 h2 = cross(d2, v);
      acc += -1.5 * uR2 * dot(h2, h2) * d2 / (s2 * s2 * s2 * s2 * s2);
    }
    v += acc * dt;
    p += v * dt;
  }

  vec3 skyDir = normalize(v);
  float px = min(length(fwidth(skyDir)), 0.05);
  vec3 col = sky(skyDir, px) * 1.7;
  if (!escaped) col = vec3(0.0);

  // Plan de l'orbite : une onde en spirale, amplitude très exagérée, uniquement pour lire l'émission.
  if (uWave > 0.001 && escaped) {
    vec3 dir = cameraRay(ndc);
    float t = -uCamPos.y / dir.y;
    if (t > 0.0) {
      vec3 q = uCamPos + dir * t;
      float rho = length(q.xz);
      float arm = cos(2.0 * atan(q.z, q.x) + uWavePhase - rho * 0.85);
      float line = pow(max(arm, 0.0), 34.0);
      float fade = smoothstep(2.6, 6.0, rho) * exp(-rho * 0.09);
      col += vec3(0.07, 0.26, 0.48) * line * fade * uWave;
    }
  }

  writeColor(col);
}
`;
