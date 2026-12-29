import { gaussian, seeded } from "@/lib/random";
import { POINTS_FRAGMENT } from "./conflict";
import type { PointsLayer } from "./engine";
import { COMMON, HEADER, NOISE } from "./glsl";

// Laboratoire, « relier deux régions » : deux feuilles d'espace jointes par un pont d'Einstein-Rosen, vues de
// l'extérieur (diagramme de plongement). Quand l'intrication baisse, le pont s'allonge, s'amincit, puis se rompt.

export const BRIDGE = /* glsl */ `${HEADER}${COMMON}
void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;
  writeColor(sky(cameraRay(ndc), length(fwidth(vUv)) * uTanFov) * 0.55);
}
`;

const BRIDGE_VERTEX = /* glsl */ `${HEADER}
/** x : distance signée depuis la gorge, y : angle, z : graine, w : 0 maille, 1 particule intriquée, 2 lien. */
layout(location = 0) in vec4 aPoint;
/** Lien : position le long du lien ; particule : dispersion autour de sa place. */
layout(location = 1) in vec4 aExtra;
out vec3 vColor;

uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uTanFov;
uniform float uAspect;
uniform float uTime;
uniform float uPixels;
uniform vec2 uJitter;
/** x : rayon de la gorge, y : demi-écart entre les feuilles, z : rupture (0 à 1), w : intrication. */
uniform vec4 uBridge;
/** Curseur sur la feuille du haut : position, force. */
uniform vec3 uTouch;
${NOISE}

vec3 sheet(float l, float angle) {
  float r = sqrt(uBridge.x * uBridge.x + l * l);
  float bend = 0.55 + 0.35 * uBridge.x;
  // Pont intact : montée progressive. Pont rompu : deux feuilles qui se referment.
  float joined = l / sqrt(l * l + bend * bend);
  float cut = (l < 0.0 ? -1.0 : 1.0) * (1.0 - 0.5 * exp(-l * l * 2.6));
  float y = uBridge.y * mix(joined, cut, uBridge.z);
  vec3 p = vec3(cos(angle) * r, y, sin(angle) * r);
  p.y += 0.045 * sin(r * 1.7 - uTime * 0.9) * smoothstep(0.8, 3.0, r);
  if (l > 0.0) {
    vec2 d = p.xz - uTouch.xy;
    p.y -= uTouch.z * 0.5 * exp(-dot(d, d) * 1.6);
  }
  return p;
}

void main() {
  float l = aPoint.x;
  float angle = aPoint.y + uTime * 0.05;
  float seed = aPoint.z;
  float side = l < 0.0 ? 0.0 : 1.0;
  vec3 upper = vec3(0.10, 0.52, 1.0);
  vec3 lower = vec3(0.55, 0.16, 1.0);
  float through = smoothstep(-1.4, 1.4, l);
  vec3 color = mix(lower, upper, through);
  vec3 pos;
  float light;
  float size;

  if (aPoint.w < 0.5) {
    pos = sheet(l, angle);
    float r = length(pos.xz);
    float throat = exp(-l * l * 1.1);
    light = 0.12 * exp(-r * r / 34.0) * (1.0 + 2.6 * throat * uBridge.w);
    // Rupture : les mailles de la gorge s'éteignent.
    light *= 1.0 - uBridge.z * smoothstep(0.75, 0.25, abs(l));
    color = mix(color, vec3(0.55, 0.85, 1.0), throat * 0.6 * (1.0 - uBridge.z));
    size = 0.015;
  } else if (aPoint.w < 1.5) {
    pos = sheet(l, angle) + aExtra.xyz * vec3(0.16, 0.2, 0.16);
    pos.y += (side * 2.0 - 1.0) * 0.14;
    light = 0.85 * (0.75 + 0.25 * sin(uTime * 1.6 + seed * 40.0));
    color = mix(color, vec3(1.0), 0.45);
    size = 0.05;
  } else {
    // Le lien passe par la gorge ; il disparaît quand l'intrication tombe sous son seuil.
    float t = aExtra.x;
    float s = mix(-abs(l), abs(l), t);
    pos = sheet(s, angle + (t - 0.5) * 0.7);
    pos += normalize(vec3(pos.x, 0.0, pos.z) + 1e-4) * -0.06;
    float alive = smoothstep(seed - 0.02, seed + 0.03, uBridge.w);
    float run = fract(t - uTime * 0.22 + seed * 17.0);
    float back = fract(1.0 - t - uTime * 0.22 + seed * 31.0);
    light = (0.05 + 0.75 * (pow(run, 22.0) + pow(back, 22.0))) * alive * (1.0 - uBridge.z);
    color = mix(mix(lower, upper, t), vec3(1.0, 0.86, 0.62), 0.55);
    size = 0.02;
  }

  vec3 v = pos - uCamPos;
  float depth = dot(v, uCamForward);
  float safe = max(depth, 0.05);
  vec2 ndc = vec2(dot(v, uCamRight) / uAspect, dot(v, uCamUp)) / (safe * uTanFov) - uJitter;
  float pixels = size * uPixels / (safe * uTanFov);
  float drawn = clamp(pixels, 1.6, 40.0);
  light *= min(1.0, pixels * pixels / (drawn * drawn));
  gl_PointSize = drawn * 1.6;
  vColor = color * light * smoothstep(0.35, 1.2, depth);
  gl_Position = vec4(ndc, 0.0, 1.0);
  if (depth < 0.35 || light < 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

/** `density` : 1 sur ordinateur, moins sur téléphone. */
export function bridgePoints(density: number, seed = 20261229): PointsLayer {
  const random = seeded(seed);
  const rows: number[] = [];
  const reach = 7.2;
  // Distances resserrées près de la gorge, où la courbure est forte.
  const spaced = (u: number) => Math.sign(u) * Math.abs(u) ** 1.35 * reach;

  const circles = 34;
  for (let i = -circles; i <= circles; i++) {
    const l = spaced(i / circles);
    const n = Math.round((150 + Math.abs(l) * 95) * density);
    for (let k = 0; k < n; k++) rows.push(l, (k / n) * Math.PI * 2, random(), 0, 0, 0, 0, 0);
  }
  const spokes = 48;
  const along = Math.round(520 * density);
  for (let i = 0; i < spokes; i++) {
    for (let k = 0; k <= along; k++) rows.push(spaced((k / along) * 2 - 1), (i / spokes) * Math.PI * 2, random(), 0, 0, 0, 0, 0);
  }
  const pairs = 90;
  const steps = Math.round(170 * density);
  for (let i = 0; i < pairs; i++) {
    const l = 1.3 + 3.2 * random();
    const angle = random() * Math.PI * 2;
    // Seuils répartis régulièrement : le nombre de liens visibles suit le curseur.
    const threshold = (i + 0.5) / pairs;
    const jitter = [gaussian(random), gaussian(random), gaussian(random), 0];
    rows.push(l, angle + 0.35, threshold, 1, ...jitter, -l, angle - 0.35, threshold, 1, ...jitter);
    for (let k = 0; k < steps; k++) rows.push(l, angle, threshold, 2, (k + 0.5) / steps, 0, 0, 0);
  }
  return { vertex: BRIDGE_VERTEX, fragment: POINTS_FRAGMENT, count: rows.length / 8, data: new Float32Array(rows), layout: [4, 4] };
}
