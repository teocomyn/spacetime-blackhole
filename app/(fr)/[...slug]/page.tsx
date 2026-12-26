import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Toute adresse inconnue passe ici : avec deux mises en page racines, Next n'a pas de page 404 commune.
// Ne pas ajouter de loading.tsx au-dessus : la réponse partirait en 200 avant l'appel à notFound().
export const metadata: Metadata = { title: "Page introuvable", robots: { index: false, follow: true } };

export default function UnknownPage() {
  notFound();
}
