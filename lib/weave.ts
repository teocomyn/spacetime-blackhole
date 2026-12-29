import { seeded } from "@/lib/random";

// Le réseau qui « tisse » l'espace : une grille carrée de nœuds, reliés à leurs voisins. Chaque lien porte un
// seuil tiré au sort : il existe tant que l'intrication restante est au-dessus de ce seuil. C'est exactement un
// modèle de percolation : sur une grille carrée infinie, le réseau se morcelle en dessous de 50 % de liens.

export type Weave = {
  /** Nœuds par côté. */
  side: number;
  /** Liens : nœud de départ, nœud d'arrivée. */
  links: Uint16Array;
  /** Seuil de chaque lien, de 0 à 1. */
  threshold: Float32Array;
  /** Niveau d'intrication sous lequel chaque nœud se détache du morceau principal. */
  detach: Float32Array;
  /** Numéro du fragment avec lequel il part, entre 0 et 1. */
  shard: Float32Array;
};

export function createWeave(side: number, seed = 7): Weave {
  const random = seeded(seed);
  const nodes = side * side;
  const pairs: number[] = [];
  for (let i = 0; i < side; i++) {
    for (let j = 0; j < side; j++) {
      const n = i * side + j;
      if (j + 1 < side) pairs.push(n, n + 1);
      if (i + 1 < side) pairs.push(n, n + side);
    }
  }
  const links = Uint16Array.from(pairs);
  const threshold = Float32Array.from({ length: links.length / 2 }, random);

  // Arbre des fusions : on ajoute les liens du plus solide au plus fragile et on note qui rejoint qui, et quand.
  const order = Array.from(threshold.keys()).sort((a, b) => threshold[a] - threshold[b]);
  const parent = Int32Array.from({ length: nodes * 2 }, (_, i) => i);
  const size = new Int32Array(nodes * 2).fill(1);
  const left = new Int32Array(nodes * 2);
  const right = new Int32Array(nodes * 2);
  const level = new Float32Array(nodes * 2);
  const find = (n: number) => {
    while (parent[n] !== n) {
      parent[n] = parent[parent[n]];
      n = parent[n];
    }
    return n;
  };
  let next = nodes;
  for (const link of order) {
    const a = find(links[link * 2]);
    const b = find(links[link * 2 + 1]);
    if (a === b) continue;
    parent[a] = next;
    parent[b] = next;
    size[next] = size[a] + size[b];
    left[next] = a;
    right[next] = b;
    level[next] = threshold[link];
    next++;
  }

  // On redescend l'arbre en suivant toujours la plus grosse moitié : l'autre est un fragment qui se détache.
  const detach = new Float32Array(nodes);
  const shard = new Float32Array(nodes);
  let trunk = next - 1;
  while (trunk >= nodes) {
    const keepLeft = size[left[trunk]] >= size[right[trunk]];
    const stack = [keepLeft ? right[trunk] : left[trunk]];
    const name = random();
    while (stack.length) {
      const n = stack.pop()!;
      if (n >= nodes) stack.push(left[n], right[n]);
      else {
        detach[n] = level[trunk];
        shard[n] = name;
      }
    }
    trunk = keepLeft ? left[trunk] : right[trunk];
  }
  return { side, links, threshold, detach, shard };
}

/** Part des nœuds encore d'un seul tenant quand il reste une fraction `bond` de l'intrication. */
export function heldTogether({ detach }: Weave, bond: number): number {
  return detach.reduce((held, level) => held + (level <= bond ? 1 : 0), 0) / detach.length;
}

let shared: { weave: Weave; perLink: number } | null = null;

/** Réseau affiché sur cet appareil : plus léger sur téléphone. Le même objet sert au rendu et aux mesures affichées. */
export function sceneWeave() {
  if (!shared) {
    const light = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    shared = light ? { weave: createWeave(39), perLink: 9 } : { weave: createWeave(49), perLink: 14 };
  }
  return shared;
}
