import { seeded } from "@/lib/random";
import type { PointsLayer } from "./engine";
import { COMMON, HEADER, NOISE } from "./glsl";

// Un trou noir et ce qui bouge autour : particules émises (évaporation) ou matière qui tombe (et le même film
// à l'envers : un trou blanc). Illustration : le ciel est dévié comme par une lentille ponctuelle.

export const FLOW = /* glsl */ `${HEADER}${COMMON}
uniform vec2 uShift;
uniform float uRadius;
uniform vec3 uTint;
uniform float uGlow;
/** Lumière qui sort de la surface elle-même (trou blanc). */
uniform float uFill;
uniform float uFlash;

void main() {
  vec2 q = vUv * 2.0 - 1.0 + uJitter - uShift;
  vec3 dir = cameraRay(q);
  float px = length(fwidth(vUv)) * uTanFov;
  vec3 toCenter = normalize(-uCamPos);
  float c = dot(dir, toCenter);
  float angle = acos(clamp(c, -1.0, 1.0));
  float edge = asin(min(uRadius / length(uCamPos), 0.999));

  vec3 side = normalize(dir - c * toCenter + 1e-6);
  float bent = angle - edge * edge * 0.9 / max(angle, 1e-3);
  vec3 seen = cos(bent) * toCenter + sin(bent) * side;
  float outside = smoothstep(edge - px, edge + px * 1.5, angle);
  vec3 col = sky(seen, max(px, length(fwidth(seen)))) * outside * 0.8;

  float rim = max(angle - edge, 0.0) / max(edge, 0.03);
  col += uTint * uGlow * outside * (0.55 * exp(-rim * 16.0) + 0.05 * exp(-rim * 2.6));
  float inner = clamp(1.0 - angle / max(edge, 1e-4), 0.0, 1.0);
  col += (1.0 - outside) * uTint * uFill * (0.5 + 0.7 * noise(vec3(q * 7.0, uTime * 0.7)) + 1.5 * pow(1.0 - inner, 3.0));
  col += uTint * uFlash * (1.6 * exp(-angle * angle * 90.0) + 0.5 * exp(-angle * 5.0));
  writeColor(col);
}
`;

const VERTEX = /* glsl */ `${HEADER}
/** Direction de départ (longueur 1) ; w : graine. */
layout(location = 0) in vec4 aDir;
/** Phase de départ, retard dans la traînée (0 à 1), vitesse, taille. */
layout(location = 1) in vec4 aRun;
out vec3 vColor;

uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uTanFov;
uniform float uAspect;
uniform float uPixels;
uniform vec2 uJitter;
uniform vec2 uShift;
uniform float uRadius;
uniform vec3 uTint;
/** 0 : émission, 1 : chute. */
uniform float uMode;
/** Horloge du flux : elle peut ralentir, s'arrêter et repartir en arrière. */
uniform float uClock;
/** Sens et vitesse de l'horloge, de -1 à 1 : la traînée reste derrière la particule. */
uniform float uSpeed;
/** Part des particules allumées. */
uniform float uRate;
uniform float uReach;
${NOISE}

void main() {
  float seed = aDir.w;
  float lit = smoothstep(seed - 0.03, seed + 0.03, uRate * 1.06 - 0.03);
  float tail = 1.0 - aRun.y;
  vec3 pos;
  vec3 color;
  float light;

  if (uMode < 0.5) {
    float s = fract(aRun.x + (uClock - aRun.y * 0.1) * (0.05 + 0.06 * aRun.z));
    float r = uRadius * 1.01 + s * uReach;
    pos = aDir.xyz * r;
    light = smoothstep(0.0, 0.04, s) * (1.0 - s) * (1.0 - s);
    color = mix(vec3(1.0), uTint * 1.6, smoothstep(0.0, 0.35, s));
  } else {
    // Chute libre : r^(3/2) décroît régulièrement avec le temps.
    float s = fract(aRun.x + uClock * (0.045 + 0.035 * aRun.z) - aRun.y * 0.022 * uSpeed);
    float far = pow(uReach, 1.5);
    float near = pow(uRadius, 1.5);
    float r = pow(mix(far, near, s), 2.0 / 3.0);
    float turn = 2.3 * log(uReach / r) + 0.6 * s;
    float cs = cos(turn);
    float sn = sin(turn);
    pos = vec3(aDir.x * cs - aDir.z * sn, aDir.y * mix(1.0, 0.55, s), aDir.z * cs + aDir.x * sn) * r;
    float close = smoothstep(uRadius * 2.6, uRadius, r);
    float reverse = smoothstep(0.15, -0.6, uSpeed);
    light = smoothstep(0.0, 0.12, s) * mix(1.0 - close * close, 1.0 + 1.6 * close, reverse);
    vec3 falling = mix(vec3(0.62, 0.8, 1.0), vec3(1.0, 0.36, 0.1), smoothstep(0.1, 0.95, close + s * 0.25));
    vec3 rising = mix(vec3(0.5, 0.68, 1.0), vec3(1.0, 0.98, 0.94), close);
    color = mix(falling, rising, reverse);
  }
  light *= lit * tail * tail * (0.35 + 0.65 * aRun.w);

  vec3 v = pos - uCamPos;
  float depth = dot(v, uCamForward);
  vec3 ray = normalize(v);
  float b = dot(uCamPos, ray);
  float h = b * b - dot(uCamPos, uCamPos) + uRadius * uRadius * 0.98;
  if (h > 0.0 && -b - sqrt(h) < length(v)) light = 0.0;

  vec2 ndc = vec2(dot(v, uCamRight) / uAspect, dot(v, uCamUp)) / (max(depth, 0.05) * uTanFov) + uShift - uJitter;
  float pixels = mix(0.008, 0.02, aRun.w * aRun.w) * mix(0.55, 1.0, tail) * uPixels / (max(depth, 0.05) * uTanFov);
  float drawn = clamp(pixels, 1.5, 26.0);
  light *= min(1.0, pixels * pixels / (drawn * drawn));
  gl_PointSize = drawn * 2.0;
  vColor = color * light;
  gl_Position = vec4(ndc, 0.0, 1.0);
  if (depth < 0.2 || light < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `${HEADER}
in vec3 vColor;
out vec4 outColor;
uniform float uWeight;
void main() {
  float d = length(gl_PointCoord * 2.0 - 1.0);
  outColor = vec4(vColor * (exp(-d * d * 7.0) * (1.0 - smoothstep(0.8, 1.0, d))) * uWeight, 0.0);
}
`;

/** Points par particule : la tête, puis sa traînée. */
const TRAIL = 6;

/** `flat` : la matière arrive surtout dans un plan (chute) ; sinon elle part dans toutes les directions. */
export function flowPoints(particles: number, flat: boolean, seed = 19740301): PointsLayer {
  const random = seeded(seed);
  const data = new Float32Array(particles * TRAIL * 8);
  for (let i = 0; i < particles; i++) {
    const angle = random() * Math.PI * 2;
    const y = flat && random() < 0.86 ? (random() + random() + random() - 1.5) * 0.24 : 1 - 2 * random();
    const r = Math.sqrt(1 - y * y);
    const run = [random(), random(), random()];
    const id = random();
    for (let k = 0; k < TRAIL; k++) {
      data.set([Math.cos(angle) * r, y, Math.sin(angle) * r, id, run[0], k / TRAIL, run[1], run[2]], (i * TRAIL + k) * 8);
    }
  }
  return { vertex: VERTEX, fragment: FRAGMENT, count: particles * TRAIL, data, layout: [4, 4] };
}
