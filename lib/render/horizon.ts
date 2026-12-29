import { seeded } from "@/lib/random";
import type { PointsLayer } from "./engine";
import { COMMON, HEADER, NOISE } from "./glsl";

// Section « Horizon » : la surface d'un trou noir couverte de bits, et un mot lancé par le visiteur qui s'y
// étale. Vue d'artiste : de loin, on ne verrait qu'une ombre. L'image traduit S = A/4 (l'information sur l'aire).

export const HORIZON = /* glsl */ `${HEADER}${COMMON}
uniform vec2 uShift;
uniform float uRadius;
/** Onde qui part du point de chute : direction, âge. */
uniform vec4 uRipple;
uniform float uGlow;

void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;
  vec2 q = ndc - uShift;
  vec3 dir = cameraRay(q);
  float px = length(fwidth(vUv)) * uTanFov;
  vec3 toCenter = normalize(-uCamPos);
  float dist = length(uCamPos);
  float c = dot(dir, toCenter);
  float angle = acos(clamp(c, -1.0, 1.0));
  float edge = asin(min(uRadius / dist, 0.999));

  // Près du bord, le ciel est étiré comme par une lentille ponctuelle.
  vec3 side = normalize(dir - c * toCenter + 1e-6);
  float bent = angle - edge * edge * 0.9 / max(angle, 1e-3);
  vec3 seen = cos(bent) * toCenter + sin(bent) * side;
  float outside = smoothstep(edge - px, edge + px * 1.5, angle);
  vec3 col = sky(seen, max(px, length(fwidth(seen)))) * outside * 0.8;

  float rim = (angle - edge) / edge;
  col += vec3(0.16, 0.5, 1.0) * uGlow * outside * (0.3 * exp(-max(rim, 0.0) * 20.0) + 0.035 * exp(-max(rim, 0.0) * 3.6));

  if (outside < 1.0) {
    float b = dot(uCamPos, dir);
    float h = b * b - dot(uCamPos, uCamPos) + uRadius * uRadius;
    if (h > 0.0) {
      vec3 n = (uCamPos + dir * (-b - sqrt(h))) / uRadius;
      float facing = max(-dot(n, dir), 0.0);
      col += (1.0 - outside) * vec3(0.05, 0.22, 0.55) * uGlow * 0.5 * pow(1.0 - facing, 4.0);
      float ring = acos(clamp(dot(n, uRipple.xyz), -1.0, 1.0)) - uRipple.w * 1.15;
      col += (1.0 - outside) * vec3(1.0, 0.62, 0.26) * 0.35 * exp(-ring * ring * 60.0) * exp(-uRipple.w * 1.1) * step(0.0, uRipple.w);
    }
  }
  writeColor(col);
}
`;

const HORIZON_VERTEX = /* glsl */ `${HEADER}
/** Place sur la surface (rayon 1) ; w : graine. */
layout(location = 0) in vec4 aHome;
/** Lettre : position dans le mot, ordre de chute de 0 à 1 ; w : 0 bit de la surface, 1 lettre, -1 éteint. */
layout(location = 1) in vec4 aLetter;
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
uniform vec2 uShift;
uniform float uRadius;
/** Part de la surface déjà éclairée. */
uniform float uCover;
/** Secondes depuis le lancer ; négatif : le mot flotte encore. */
uniform float uDrop;
uniform float uWord;
/** Centre du mot, et sa taille. */
uniform vec4 uPlace;
/** Rayonnement : part des bits déjà repartis. */
uniform float uLeak;
uniform vec4 uRipple;
${NOISE}

void main() {
  float seed = aHome.w;
  float spin = uTime * 0.05;
  float cs = cos(spin);
  float sn = sin(spin);
  vec3 home = vec3(aHome.x * cs + aHome.z * sn, aHome.y, aHome.z * cs - aHome.x * sn);
  vec3 pos = home * uRadius * 1.003;
  vec3 color;
  float light;
  float size = 0.0105;
  float onSurface = 1.0;

  if (aLetter.w < 0.5) {
    // Un bit : 0 (sombre) ou 1 (clair), qui change de temps en temps.
    float beat = uTime * (0.25 + 0.5 * fract(seed * 7.7)) + seed * 91.0;
    float now = step(0.8, hash(vec3(floor(beat), seed * 53.0, 1.0)));
    float before = step(0.8, hash(vec3(floor(beat) - 1.0, seed * 53.0, 1.0)));
    float bit = mix(before, now, smoothstep(0.0, 0.18, fract(beat)));
    color = mix(vec3(0.05, 0.24, 0.75), vec3(0.42, 0.82, 1.0), bit);
    light = mix(0.035, 0.5, bit) * smoothstep(seed * 0.8, seed * 0.8 + 0.2, uCover);
    float ring = acos(clamp(dot(home, uRipple.xyz), -1.0, 1.0)) - uRipple.w * 1.15;
    light *= 1.0 + 5.0 * exp(-ring * ring * 40.0) * exp(-uRipple.w * 0.9) * step(0.0, uRipple.w);
  } else {
    vec3 word = uPlace.xyz + (uCamRight * aLetter.x + uCamUp * aLetter.y) * uPlace.w;
    vec3 float_ = vec3(noise(vec3(seed * 40.0, uTime * 0.5, 1.0)), noise(vec3(seed * 40.0, uTime * 0.5, 7.0)), noise(vec3(seed * 40.0, uTime * 0.5, 13.0))) - 0.5;
    word += float_ * 0.035;
    // Chute : les lettres partent l'une après l'autre, accélèrent et s'enroulent autour de l'horizon.
    float t = clamp((uDrop - aLetter.z * 1.1 - seed * 0.55) / 2.3, 0.0, 1.0);
    float fall = t * t * (1.6 - 0.6 * t);
    // Point d'impact, puis étalement sur toute la surface.
    float spread = smoothstep(0.0, 1.0, (uDrop - aLetter.z * 1.1 - seed * 0.55 - 2.3) / 4.0);
    vec3 entry = normalize(uRipple.xyz + float_ * 0.5);
    vec3 landed = normalize(mix(entry, home, spread * spread * (3.0 - 2.0 * spread)));
    float r0 = length(word);
    vec3 d0 = word / r0;
    float turn = 5.6 * fall * (1.0 - 0.35 * seed);
    vec3 d = normalize(mix(d0, entry, smoothstep(0.0, 1.0, fall)));
    float loose = (1.0 - fall) * step(0.001, fall);
    d = normalize(d + (uCamRight * sin(turn) + cross(uCamRight, entry) * (1.0 - cos(turn)) * 0.6) * loose * 0.9);
    pos = t >= 1.0 ? landed * uRadius * 1.006 : d * mix(r0, uRadius * 1.006, fall);
    if (uDrop < 0.0) pos = word;
    onSurface = step(1.0, t);
    color = mix(vec3(1.0, 0.86, 0.66), vec3(1.0, 0.55, 0.18), smoothstep(0.0, 0.9, t));
    light = mix(mix(0.1, 0.05, t), 0.85, spread) * uWord * step(0.0, aLetter.w);
    size = mix(0.0085, 0.0115, onSurface);
    float beat = step(0.45, hash(vec3(floor(uTime * (0.6 + seed) + seed * 60.0), seed * 31.0, 2.0)));
    light *= mix(1.0, 0.15 + 0.85 * beat, onSurface);
  }

  // Rayonnement de Hawking : les bits repartent un à un, brouillés.
  float gone = clamp((uLeak - fract(seed * 13.7) * 0.92) / 0.08, 0.0, 1.0);
  float travel = max(uLeak - fract(seed * 13.7) * 0.92, 0.0);
  if (gone > 0.0) {
    vec3 out_ = normalize(home + (vec3(hash(vec3(seed, 1.0, 2.0)), hash(vec3(seed, 3.0, 4.0)), hash(vec3(seed, 5.0, 6.0))) - 0.5) * 0.9);
    float cycle = fract(travel * 1.3 + uTime * 0.035 * (0.6 + seed) + seed);
    pos = mix(pos, out_ * (uRadius + cycle * 5.5), gone);
    light = mix(light, light * 1.5 * smoothstep(0.0, 0.05, cycle) * (1.0 - cycle), gone);
    onSurface *= 1.0 - gone;
    size *= 1.0 + 0.4 * gone;
  }

  vec3 v = pos - uCamPos;
  float depth = dot(v, uCamForward);
  vec3 ray = normalize(v);
  float facing = dot(normalize(pos), -ray);
  if (onSurface > 0.5) light *= smoothstep(0.0, 0.7, facing);
  else {
    // Caché derrière l'horizon ?
    float b = dot(uCamPos, ray);
    float h = b * b - dot(uCamPos, uCamPos) + uRadius * uRadius * 0.99;
    if (h > 0.0 && -b - sqrt(h) < length(v)) light = 0.0;
  }
  vec2 ndc = vec2(dot(v, uCamRight) / uAspect, dot(v, uCamUp)) / (max(depth, 0.05) * uTanFov) + uShift - uJitter;
  float pixels = size * uPixels / (max(depth, 0.05) * uTanFov);
  float drawn = clamp(pixels, 1.6, 40.0);
  light *= min(1.0, pixels * pixels / (drawn * drawn));
  gl_PointSize = drawn * 1.6;
  vColor = color * light;
  gl_Position = vec4(ndc, 0.0, 1.0);
  if (depth < 0.2 || light < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

/** Un bit : un petit carré net, pour qu'on lise une information et non une étoile. */
const HORIZON_FRAGMENT = /* glsl */ `${HEADER}
in vec3 vColor;
out vec4 outColor;
uniform float uWeight;
void main() {
  vec2 q = abs(gl_PointCoord * 2.0 - 1.0);
  float m = max(q.x, q.y);
  outColor = vec4(vColor * (smoothstep(0.78, 0.6, m) + 0.1 * (1.0 - m)) * uWeight, 0.0);
}
`;

const STRIDE = 8;
export const WORD_POINTS = 7000;

/** `bits` : nombre de carreaux dessinés sur la surface. */
export function horizonPoints(bits: number, letters = WORD_POINTS, seed = 20261229): PointsLayer & { letters: number } {
  const random = seeded(seed);
  const count = bits + letters;
  const data = new Float32Array(count * STRIDE);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const word = i >= bits;
    // Répartition régulière sur la sphère (spirale de Fibonacci), au hasard pour les lettres.
    const y = word ? 1 - 2 * random() : 1 - ((i + 0.5) / bits) * 2;
    const angle = word ? random() * Math.PI * 2 : i * golden;
    const r = Math.sqrt(1 - y * y);
    data.set([Math.cos(angle) * r, y, Math.sin(angle) * r, random(), 0, 0, 0, word ? -1 : 0], i * STRIDE);
  }
  return { vertex: HORIZON_VERTEX, fragment: HORIZON_FRAGMENT, count, data, layout: [4, 4], revision: 0, letters };
}

/** Écrit un mot avec les points réservés aux lettres : chaque point tombe sur un pixel d'encre. Renvoie la largeur du mot. */
export function writeWord(points: PointsLayer & { letters: number }, word: string, family: string): number {
  const first = points.count - points.letters;
  const canvas = document.createElement("canvas");
  const height = 120;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const font = `600 ${height * 0.7}px ${family}`;
  let ink: number[] = [];
  let width = 1;
  if (context && word.trim()) {
    context.font = font;
    width = Math.max(1, Math.ceil(context.measureText(word).width) + 8);
    canvas.width = width;
    canvas.height = height;
    context.font = font;
    context.textBaseline = "middle";
    context.fillText(word, 4, height / 2);
    const { data } = context.getImageData(0, 0, width, height);
    ink = Array.from({ length: width * height }, (_, i) => i).filter((i) => data[i * 4 + 3] > 128);
  }
  const random = seeded(7);
  for (let i = 0; i < points.letters; i++) {
    const at = (first + i) * STRIDE + 4;
    if (!ink.length) {
      points.data[at + 3] = -1;
      continue;
    }
    const pixel = ink[Math.floor(random() * ink.length)];
    const x = (pixel % width) + random();
    const y = Math.floor(pixel / width) + random();
    points.data.set([(x - width / 2) / height, (height / 2 - y) / height, x / width, 1], at);
  }
  points.revision = (points.revision ?? 0) + 1;
  return width / height;
}
