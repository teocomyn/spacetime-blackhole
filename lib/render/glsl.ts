// Morceaux GLSL partagés par tous les rendus de trous noirs du site (GLSL ES 3.00).

export const HEADER = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
`;

export const FULLSCREEN_VERTEX = /* glsl */ `${HEADER}
out vec2 vUv;
void main() {
  // Un seul triangle qui couvre l'écran, sans tampon de sommets.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

/** Bruit et couleur de corps noir, utilisables aussi dans un shader de sommets. */
export const NOISE = /* glsl */ `
float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}

// Couleur (linéaire) d'un corps noir à la température donnée, en kelvins.
vec3 blackbody(float kelvin) {
  float t = clamp(kelvin, 1000.0, 40000.0) / 100.0;
  vec3 c;
  c.r = t <= 66.0 ? 1.0 : 1.292936 * pow(t - 60.0, -0.1332047592);
  c.g = t <= 66.0 ? 0.39008157 * log(t) - 0.63184144 : 1.12989086 * pow(t - 60.0, -0.0755148492);
  c.b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : 0.54320679 * log(t - 10.0) - 1.19625409);
  return pow(clamp(c, 0.0, 1.0), vec3(2.2));
}
`;

/** Caméra, bruit, ciel, couleur d'un corps noir et disque d'accrétion. */
export const COMMON = /* glsl */ `
in vec2 vUv;
out vec4 outColor;

uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uTanFov;
uniform float uAspect;
uniform float uViewShift;
uniform float uTime;
uniform int uMaxSteps;
uniform vec2 uJitter;
uniform float uWeight;
uniform float uEncode;

${NOISE}
// Ciel procédural : une bande galactique et des étoiles. px = taille angulaire du pixel sur le ciel,
// pour que les étoiles gardent leur flux au lieu de scintiller quand elles sont plus fines qu'un pixel.
vec3 sky(vec3 d, float px) {
  vec3 col = vec3(0.0);
  const vec3 GAL_N = vec3(0.3501, 0.8602, -0.3701);
  const vec3 GAL_C = vec3(-0.7071, 0.0109, -0.7070);
  float lat = dot(d, GAL_N);
  float core = pow(max(dot(d, GAL_C) * 0.5 + 0.5, 0.0), 4.0);
  float clouds = fbm(d * 3.1 + 7.3);
  float band = exp(-lat * lat * mix(30.0, 11.0, core));
  float dust = smoothstep(0.42, 0.72, fbm(d * 6.3 + vec3(1.7, 4.2, 9.1))) * exp(-lat * lat * 55.0);
  vec3 glow = mix(vec3(0.009, 0.015, 0.034), vec3(0.036, 0.027, 0.028), core);
  col += glow * band * (0.25 + 1.6 * clouds * clouds) * (1.0 - 0.8 * dust);
  col += vec3(0.0016, 0.003, 0.0085) * smoothstep(0.35, 0.85, clouds);

  for (int layer = 0; layer < 3; layer++) {
    float scale = layer == 0 ? 60.0 : (layer == 1 ? 130.0 : 240.0);
    vec3 g = d * scale;
    vec3 cell = floor(g);
    float h = hash(cell + float(layer) * 17.0);
    float threshold = 0.972 - 0.03 * band;
    if (h > threshold) {
      vec3 pos = cell + 0.5 + 0.4 * (vec3(hash(cell + 1.7), hash(cell + 3.1), hash(cell + 5.3)) - 0.5);
      float dist = length(g - pos);
      float base = layer == 0 ? 0.12 : 0.16;
      float radius = clamp(px * scale * 0.9, base, 0.42);
      float k = (h - threshold) / (1.0 - threshold);
      float flux = (0.12 + 3.4 * k * k * k * k) * (layer == 0 ? 2.4 : (layer == 1 ? 1.1 : 0.6));
      float star = exp(-dist * dist / (radius * radius) * 3.0) * flux * (base * base) / (radius * radius);
      col += blackbody(mix(3400.0, 13000.0, pow(hash(cell + 9.0), 1.6))) * star;
    }
  }
  return col;
}

// Disque mince : profil de température T(r) ∝ r^(-3/4) (1 - sqrt(r_in/r))^(1/4), couleur de corps noir
// décalée par l'effet Doppler et la gravité. La luminosité réelle varie comme la puissance 4 de T et du
// décalage : elle est adoucie ici pour que les deux côtés du disque restent visibles.
vec4 diskShade(float r, float inner, float outer, float angle, float omega, float shift, float kelvin, float power) {
  float q = inner / r;
  float temp = pow(q, 0.75) * pow(max(1.0 - sqrt(q), 0.0), 0.25) / 0.488;
  float x = clamp((r - inner) / (outer - inner), 0.0, 1.0);

  // Matière entraînée par la rotation différentielle : deux couches décalées qui se relaient,
  // pour que l'enroulement ne finisse pas en bruit illisible.
  float period = 26.0;
  float phase = uTime / period;
  float p1 = fract(phase);
  float p2 = fract(phase + 0.5);
  float ring = r / inner;
  float a1 = angle - omega * (p1 - 0.5) * period;
  float a2 = angle - omega * (p2 - 0.5) * period;
  vec3 c1 = vec3(ring * 3.4, cos(a1) * 1.7, sin(a1) * 1.7) + floor(phase) * 3.7;
  vec3 c2 = vec3(ring * 3.4, cos(a2) * 1.7, sin(a2) * 1.7) + floor(phase + 0.5) * 3.7 + 41.0;
  float s1 = fbm(c1) * 0.62 + noise(vec3(ring * 17.0, c1.yz * 1.6) + 5.0) * 0.38;
  float s2 = fbm(c2) * 0.62 + noise(vec3(ring * 17.0, c2.yz * 1.6) + 5.0) * 0.38;
  float s = mix(s1, s2, abs(1.0 - 2.0 * p1));

  float edge = smoothstep(0.0, 0.03, x) * smoothstep(1.0, 0.35, x);
  float density = edge * (0.16 + 1.9 * s * s);
  vec3 tint = blackbody(kelvin * max(temp * shift, 0.05));
  float light = pow(temp, 2.4) * pow(max(shift, 0.0), 3.0) * power;
  return vec4(tint * light * density, clamp(density * 1.25, 0.0, 0.97));
}

// Résultat d'un rayon : lumière du disque, part du ciel encore visible derrière, direction finale.
// critical : le rayon a tourné près de la sphère de photons, là où l'image change très vite d'un pixel à l'autre.
struct Trace {
  vec3 light;
  float through;
  vec3 dir;
  bool critical;
};

const int EXTRA_SAMPLES = 5;
vec2 extraJitter(int i) {
  if (i == 0) return vec2(-0.4, -0.1);
  if (i == 1) return vec2(0.1, -0.4);
  if (i == 2) return vec2(0.4, 0.15);
  if (i == 3) return vec2(-0.15, 0.4);
  return vec2(0.22, -0.2);
}

void writeColor(vec3 c) {
  c = max(c, 0.0) * uWeight;
  // Sans cible flottante, la lumière est comprimée avant d'être stockée sur 8 bits.
  if (uEncode > 0.5) c = c / (1.0 + c);
  outColor = vec4(c, 1.0);
}

vec3 cameraRay(vec2 ndc) {
  return normalize(uCamForward + uCamRight * ndc.x * uAspect * uTanFov + uCamUp * (ndc.y + 2.0 * uViewShift) * uTanFov);
}
`;
