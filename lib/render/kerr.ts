import { COMMON, HEADER } from "./glsl";

// Trou noir en rotation, en unités où la masse vaut 1 (rayon de l'horizon r+ = 1 + sqrt(1 - a²)).
// Coordonnées de Kerr-Schild cartésiennes, axe de rotation z. Les photons sont suivis avec les équations de
// Hamilton pour H = ½ (g^{μν} p_μ p_ν). Remonter le temps autour d'un trou noir de rotation a revient à suivre
// un photon vers le futur autour d'un trou noir de rotation -a : les rayons traversent alors l'horizon sans
// singularité de coordonnées.
export const KERR = /* glsl */ `${HEADER}${COMMON}
uniform float uSpin;
uniform float uDiskInner;
uniform float uDiskOuter;
uniform float uDiskPower;
uniform float uDiskKelvin;
uniform float uJets;
/** 1 : décalages Doppler et gravitationnel réels ; 0 : disque uniforme, comme dans le film Interstellar. */
uniform float uDoppler;

const int MAX_STEPS = 300;

float kerrRadius(vec3 x, float a) {
  float b = dot(x, x) - a * a;
  return sqrt(0.5 * (b + sqrt(b * b + 4.0 * a * a * x.z * x.z)));
}

void deriv(vec3 x, vec3 p, float a, out vec3 dx, out vec3 dp, out float r) {
  float a2 = a * a;
  float z2 = x.z * x.z;
  float b = dot(x, x) - a2;
  float r2 = 0.5 * (b + sqrt(b * b + 4.0 * a2 * z2));
  r = sqrt(r2);
  float A = r2 + a2;
  float Q = r2 * r2 + a2 * z2;
  float f = 2.0 * r2 * r / Q;
  vec3 l = vec3((r * x.x + a * x.y) / A, (r * x.y - a * x.x) / A, x.z / r);
  float s = 1.0 + dot(l, p);
  dx = p - f * s * l;

  float D = r * (x.x * x.x + x.y * x.y) / (A * A) + z2 / (r2 * r);
  vec3 dr = vec3(x.x / A, x.y / A, x.z / r2) / D;
  vec3 df = ((6.0 * a2 * z2 * r2 - 2.0 * r2 * r2 * r2) / (Q * Q)) * dr;
  df.z -= 4.0 * a2 * r2 * r * x.z / (Q * Q);
  float W = x.x * p.x + x.y * p.y;
  float U = x.y * p.x - x.x * p.y;
  float lpr = (W * A - 2.0 * r * (r * W + a * U)) / (A * A) - x.z * p.z / r2;
  vec3 dlp = lpr * dr + vec3((r * p.x - a * p.y) / A, (r * p.y + a * p.x) / A, p.z / r);
  dp = 0.5 * s * s * df + f * s * dlp;
}

// Le monde a l'axe y vers le haut, le calcul a l'axe de rotation z.
vec3 toKerr(vec3 w) { return vec3(w.x, -w.z, w.y); }
vec3 toWorld(vec3 k) { return vec3(k.x, k.z, -k.y); }

Trace traceRay(vec2 ndc) {
  vec3 d = toKerr(cameraRay(ndc));
  vec3 x = toKerr(uCamPos);
  float a = -uSpin;

  // Quantité de mouvement du photon mesurée par un observateur immobile, exprimée dans les coordonnées.
  float r = kerrRadius(x, a);
  float A = r * r + a * a;
  float f = 2.0 * r * r * r / (r * r * r * r + a * a * x.z * x.z);
  vec3 l = vec3((r * x.x + a * x.y) / A, (r * x.y - a * x.x) / A, x.z / r);
  float lapse = sqrt(max(1.0 - f, 1e-3));
  float ld = dot(l, d);
  vec3 nn = d + (lapse - 1.0) * l * ld;
  float ln = lapse * ld;
  vec3 p = (nn + f * l * (1.0 / lapse + f * ln / (1.0 - f) + ln)) / lapse;

  float lz = x.y * p.x - x.x * p.y;
  float horizon = 1.0 + sqrt(max(1.0 - a * a, 0.0));
  float far = max(60.0, r * 1.05);

  vec3 col = vec3(0.0);
  float transmittance = 1.0;
  bool escaped = false;
  float turned = 0.0;

  for (int i = 0; i < MAX_STEPS; i++) {
    if (i >= uMaxSteps || transmittance < 0.01) break;
    vec3 dx1; vec3 dp1; vec3 dx2; vec3 dp2; float rr; float rm;
    deriv(x, p, a, dx1, dp1, rr);
    if (rr < horizon * 1.002) break;
    if (rr > far && dot(x, dx1) > 0.0) { escaped = true; break; }
    float dt = clamp(0.075 * (rr - 0.55 * horizon), 0.02, 8.0);
    deriv(x + 0.5 * dt * dx1, p + 0.5 * dt * dp1, a, dx2, dp2, rm);
    vec3 prev = x;
    x += dt * dx2;
    p += dt * dp2;
    turned += length(cross(prev, dx2)) / dot(prev, prev) * dt;

    if (prev.z * x.z < 0.0) {
      vec3 hit = mix(prev, x, prev.z / (prev.z - x.z));
      float rh = sqrt(max(hit.x * hit.x + hit.y * hit.y - a * a, 0.0));
      if (rh > uDiskInner && rh < uDiskOuter) {
        // Orbites circulaires de Kerr : Ω = 1 / (r^{3/2} + a), g = 1 / (u^t (1 - Ω L)).
        float r15 = rh * sqrt(rh);
        float omega = 1.0 / (r15 + uSpin);
        float ut = (r15 + uSpin) / sqrt(max(rh * rh * rh - 3.0 * rh * rh + 2.0 * uSpin * r15, 1e-3));
        float shift = 1.0 / (lapse * ut * max(1.0 - omega * lz, 0.12));
        vec4 disk = diskShade(rh, uDiskInner, uDiskOuter, atan(hit.y, hit.x), omega * 9.0, mix(1.0, shift, uDoppler), uDiskKelvin, uDiskPower);
        col += transmittance * disk.rgb;
        transmittance *= 1.0 - disk.a;
      }
    }

    // Jets : illustration, sans calcul du plasma ni du champ magnétique.
    if (uJets > 0.0) {
      float hgt = abs(x.z);
      if (hgt > 1.6 && hgt < 46.0) {
        float w = 0.34 + 0.34 * pow(hgt, 0.66);
        float q = dot(x.xy, x.xy) / (w * w);
        if (q < 5.0) {
          float knots = 0.45 + 1.1 * noise(vec3(x.xy / w * 1.3, hgt * 0.42 - uTime * 1.1));
          float fade = smoothstep(1.6, 4.0, hgt) * exp(-hgt * 0.095);
          float density = exp(-q * 2.2) * fade * knots / w;
          col += transmittance * mix(vec3(0.55, 0.75, 1.0), vec3(0.2, 0.36, 1.0), clamp(q, 0.0, 1.0)) * density * dt * uJets * 0.42;
        }
      }
    }
  }


  Trace result;
  result.light = col;
  result.through = escaped ? transmittance : 0.0;
  result.dir = normalize(toWorld(p));
  result.critical = turned > 4.4;
  return result;
}

void main() {
  vec2 ndc = vUv * 2.0 - 1.0 + uJitter;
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

  writeColor(col);
}
`;
