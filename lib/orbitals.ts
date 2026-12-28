// Tirage de positions d'électron dans l'atome d'hydrogène, selon |ψ|² (états n, l, m = 0).

const STEPS = 640;

/** Polynôme de Laguerre généralisé, par récurrence. */
function laguerre(k: number, alpha: number, x: number) {
  let a = 1;
  let b = 1 + alpha - x;
  if (k === 0) return a;
  for (let i = 1; i < k; i++) [a, b] = [b, ((2 * i + 1 + alpha - x) * b - (i + alpha) * a) / (i + 1)];
  return b;
}

function legendre(l: number, x: number) {
  let a = 1;
  let b = x;
  if (l === 0) return a;
  for (let i = 1; i < l; i++) [a, b] = [b, ((2 * i + 1) * x * b - i * a) / (i + 1)];
  return b;
}

/** Inverse de la fonction de répartition, tabulée. */
function sampler(density: (x: number) => number, from: number, to: number) {
  const cdf = new Float64Array(STEPS + 1);
  const width = (to - from) / STEPS;
  for (let i = 0; i < STEPS; i++) cdf[i + 1] = cdf[i] + density(from + (i + 0.5) * width);
  const total = cdf[STEPS];
  return (u: number) => {
    const goal = u * total;
    let lo = 0;
    let hi = STEPS;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] <= goal) lo = mid;
      else hi = mid;
    }
    return from + (lo + (goal - cdf[lo]) / Math.max(cdf[hi] - cdf[lo], 1e-12)) * width;
  };
}

/** Renvoie une fonction qui tire une position (axe de l'orbitale : y) et le signe de ψ en ce point. */
export function orbitalSampler(n: number, l: number, random: () => number) {
  const radial = (r: number) => Math.pow(r, l) * Math.exp(-r / n) * laguerre(n - l - 1, 2 * l + 1, (2 * r) / n);
  const reach = n * (3 * n + 8);
  const pickRadius = sampler((r) => (r * radial(r)) ** 2, 0, reach);
  const pickCosine = sampler((x) => legendre(l, x) ** 2, -1, 1);
  return (): [number, number, number, number] => {
    const r = pickRadius(random());
    const c = pickCosine(random());
    const s = Math.sqrt(1 - c * c);
    const phi = random() * Math.PI * 2;
    return [r * s * Math.cos(phi), r * c, r * s * Math.sin(phi), Math.sign(radial(r) * legendre(l, c)) || 1];
  };
}
