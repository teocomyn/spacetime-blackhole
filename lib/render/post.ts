import { HEADER } from "./glsl";

// Halo lumineux par réductions puis agrandissements successifs (filtre double), puis image finale.
export const DOWN = /* glsl */ `${HEADER}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uFirst;
uniform float uDecode;

vec3 fetch(vec2 uv) {
  vec3 c = texture(uTex, uv).rgb;
  if (uDecode > 0.5) c = c / max(1.0 - c, 0.004);
  if (uFirst > 0.5) {
    // Seules les hautes lumières alimentent le halo ; le plafond évite qu'un pixel isolé clignote.
    float m = max(c.r, max(c.g, c.b));
    float knee = max(m - 0.55, 0.0);
    c *= knee / max(m, 1e-4);
    c = min(c, vec3(9.0));
  }
  return c;
}

void main() {
  vec3 c = fetch(vUv) * 4.0;
  c += fetch(vUv + uTexel * vec2(-1.0, -1.0));
  c += fetch(vUv + uTexel * vec2(1.0, -1.0));
  c += fetch(vUv + uTexel * vec2(-1.0, 1.0));
  c += fetch(vUv + uTexel * vec2(1.0, 1.0));
  outColor = vec4(c / 8.0, 1.0);
}
`;

export const UP = /* glsl */ `${HEADER}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTex;
uniform sampler2D uBase;
uniform vec2 uTexel;
uniform float uSpread;

void main() {
  vec3 c = texture(uTex, vUv + uTexel * vec2(-1.0, 0.0)).rgb;
  c += texture(uTex, vUv + uTexel * vec2(1.0, 0.0)).rgb;
  c += texture(uTex, vUv + uTexel * vec2(0.0, -1.0)).rgb;
  c += texture(uTex, vUv + uTexel * vec2(0.0, 1.0)).rgb;
  c += texture(uTex, vUv + uTexel * vec2(-0.5, -0.5)).rgb * 2.0;
  c += texture(uTex, vUv + uTexel * vec2(0.5, -0.5)).rgb * 2.0;
  c += texture(uTex, vUv + uTexel * vec2(-0.5, 0.5)).rgb * 2.0;
  c += texture(uTex, vUv + uTexel * vec2(0.5, 0.5)).rgb * 2.0;
  outColor = vec4(texture(uBase, vUv).rgb + c / 12.0 * uSpread, 1.0);
}
`;

export const COMPOSITE = /* glsl */ `${HEADER}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTex;
uniform sampler2D uBloom;
uniform vec2 uTexel;
uniform float uBloomAmount;
uniform float uExposure;
uniform float uDecode;
uniform float uSharpen;
uniform float uSeed;

vec3 scene(vec2 uv) {
  vec3 c = texture(uTex, uv).rgb;
  if (uDecode > 0.5) c = c / max(1.0 - c, 0.004);
  return c;
}

// Courbe filmique ACES (approximation de K. Narkowicz), puis gamma.
vec3 film(vec3 x) {
  x *= uExposure;
  x = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  return pow(x, vec3(1.0 / 2.2));
}

float grain(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453);
}

void main() {
  vec3 bloom = texture(uBloom, vUv).rgb * uBloomAmount;
  vec3 c = film(scene(vUv) + bloom);
  if (uSharpen > 0.0) {
    vec3 n = film(scene(vUv + vec2(0.0, uTexel.y)) + bloom);
    vec3 s = film(scene(vUv - vec2(0.0, uTexel.y)) + bloom);
    vec3 e = film(scene(vUv + vec2(uTexel.x, 0.0)) + bloom);
    vec3 w = film(scene(vUv - vec2(uTexel.x, 0.0)) + bloom);
    vec3 lo = min(c, min(min(n, s), min(e, w)));
    vec3 hi = max(c, max(max(n, s), max(e, w)));
    c = clamp(c + uSharpen * (4.0 * c - n - s - e - w), lo, hi);
  }
  // Un grain inférieur à un niveau de gris casse les bandes dans les noirs.
  c += (grain(gl_FragCoord.xy) + grain(gl_FragCoord.xy + 19.7) - 1.0) / 255.0;
  outColor = vec4(c, 1.0);
}
`;
