import { COMMON, HEADER } from "./glsl";

// Trou noir sans rotation, en unités où le rayon de l'horizon vaut 1.
// Chaque pixel suit un rayon de lumière en remontant le temps : l'accélération -3/2 h² r / |r|^5
// reproduit exactement la courbure des géodésiques lumineuses (méthode de R. Antonelli, « Starless »).
export const SCHWARZSCHILD = /* glsl */ `${HEADER}${COMMON}
uniform vec3 uDiskNormal;
uniform float uDiskInner;
uniform float uDiskOuter;
uniform float uDiskPower;
uniform float uDiskKelvin;
uniform vec2 uMouse;
uniform float uMouseLens;

const int MAX_STEPS = 260;

Trace traceRay(vec2 ndc) {
  vec3 dir = cameraRay(ndc);
  vec3 p = uCamPos;

  // Un observateur immobile mesure les angles dans son repère local. Pour retrouver la direction
  // de départ du rayon dans les coordonnées de Schwarzschild : tan ψ = tan α / sqrt(1 - r_s / r).
  float r0 = length(p);
  vec3 radial = p / r0;
  float cosA = dot(dir, radial);
  vec3 tangential = dir - cosA * radial;
  float sinA = length(tangential);
  if (sinA > 1e-5 && r0 > 1.0) {
    tangential /= sinA;
    float psi = atan(sinA, cosA * sqrt(max(1.0 - 1.0 / r0, 1e-4)));
    dir = cos(psi) * radial + sin(psi) * tangential;
  }

  vec3 v = dir;
  vec3 hv = cross(p, v);
  float h2 = dot(hv, hv);
  vec3 n = normalize(uDiskNormal);
  vec3 b1 = normalize(cross(n, vec3(0.31, 0.0, 1.0)));
  vec3 b2 = cross(n, b1);

  // Énergie du rayon dans cette paramétrisation, et moment cinétique du photon qui arrive (sens inverse).
  float energy = sqrt(max(1.0 - h2 / (r0 * r0 * r0), 1e-4));
  float lz = -dot(hv, n) / energy;
  float camShift = min(inversesqrt(max(1.0 - 1.0 / r0, 1e-3)), 1.5);

  vec3 col = vec3(0.0);
  float transmittance = 1.0;
  bool escaped = false;
  float turned = 0.0;

  for (int i = 0; i < MAX_STEPS; i++) {
    if (i >= uMaxSteps || transmittance < 0.01) break;
    float r2 = dot(p, p);
    float r = sqrt(r2);
    if (r < 1.0) break;
    if (r > 36.0 && dot(p, v) > 0.0) { escaped = true; break; }
    float dt = clamp(0.05 * r, 0.012, 2.4);

    vec3 prev = p;
    turned += length(cross(p, v)) / r2 * dt;
    v += -1.5 * h2 * p / (r2 * r2 * r) * dt;
    p += v * dt;

    float dPrev = dot(prev, n);
    float dNow = dot(p, n);
    if (dPrev * dNow < 0.0) {
      vec3 hit = mix(prev, p, dPrev / (dPrev - dNow));
      float rh = length(hit);
      if (rh > uDiskInner && rh < uDiskOuter) {
        // Décalage exact d'une orbite circulaire : g = sqrt(1 - 3 r_s / 2r) / (1 - Ω L).
        float omega = sqrt(0.5 / (rh * rh * rh));
        float shift = camShift * sqrt(max(1.0 - 1.5 / rh, 0.0)) / max(1.0 - omega * lz, 0.15);
        float angle = atan(dot(hit, b2), dot(hit, b1));
        vec4 disk = diskShade(rh, uDiskInner, uDiskOuter, angle, omega * 4.0, shift, uDiskKelvin, uDiskPower);
        col += transmittance * disk.rgb;
        transmittance *= 1.0 - disk.a;
      }
    }
  }


  Trace result;
  result.light = col;
  result.through = escaped ? transmittance : 0.0;
  result.dir = normalize(v);
  result.critical = turned > 4.4;
  return result;
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;

  // Le curseur agit comme une petite lentille gravitationnelle ponctuelle : chaque pixel voit le ciel
  // dévié selon β = θ - θE² θ / |θ|², ce qui dessine un anneau d'Einstein autour du pointeur.
  vec3 cursorGlow = vec3(0.0);
  float cursorShadow = 1.0;
  if (uMouseLens > 0.0) {
    vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
    float r = max(length(d), 1e-4);
    float shadow = uMouseLens * 0.34;
    cursorGlow = vec3(0.32, 0.62, 1.0) * exp(-pow((r - shadow * 1.08) / (uMouseLens * 0.045), 2.0)) * 1.1;
    cursorShadow = smoothstep(shadow * 0.96, shadow * 1.04, r);
    vec2 beta = d - (uMouseLens * uMouseLens / (r * r)) * d;
    ndc = uMouse + beta / vec2(uAspect, 1.0);
  }


  Trace first = traceRay(ndc);
  float px = min(length(fwidth(first.dir)), 0.05);
  vec2 pixel = fwidth(vUv) * 2.0;
  vec3 col = first.light;
  if (first.through > 0.0) col += first.through * sky(first.dir, px);

  // Anneau de photons : plus fin qu'un pixel, on y calcule plusieurs rayons.
  if (first.critical) {
    for (int i = 0; i < EXTRA_SAMPLES; i++) {
      Trace t = traceRay(ndc + extraJitter(i) * pixel);
      col += t.light;
      if (t.through > 0.0) col += t.through * sky(t.dir, px);
    }
    col /= float(EXTRA_SAMPLES + 1);
  }

  writeColor(col * cursorShadow + cursorGlow);
}
`;
