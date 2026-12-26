import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Locale } from "@/context/AppContext";

// Image de partage servie à un chemin fixe : avec deux mises en page racines (FR et EN),
// un fichier opengraph-image à la racine d'app/ ne s'appliquerait plus à toutes les pages.
// Le fond est un rendu du moteur du site (lib/brand/social.jpg).

export const SOCIAL_IMAGE = { width: 1200, height: 630 };

const SOCIAL_TEXT = {
  fr: { title: "L'espace n'existe pas", tagline: "Trous noirs · intrication · espace-temps" },
  en: { title: "Space does not exist", tagline: "Black holes · entanglement · spacetime" },
} as const;

export function socialImage(locale: Locale) {
  const text = SOCIAL_TEXT[locale];
  const background = readFileSync(join(process.cwd(), "lib/brand/social.jpg")).toString("base64");
  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: "#000" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/jpeg;base64,${background}`}
          alt=""
          width={SOCIAL_IMAGE.width}
          height={SOCIAL_IMAGE.height}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
            marginTop: 54,
            color: "#f2f7ff",
          }}
        >
          <div style={{ fontSize: 84, letterSpacing: -3 }}>{text.title}</div>
          <div style={{ marginTop: 14, fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: "#b9cbdc" }}>
            {text.tagline}
          </div>
        </div>
      </div>
    ),
    SOCIAL_IMAGE
  );
}
