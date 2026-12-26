import { RayEngine } from "./engine";
import { KERR } from "./kerr";
import { holeUniforms, type HoleConfig } from "@/lib/holeConfig";

/** Image haute définition du trou noir réglé par le visiteur, signée discrètement de l'adresse du site. */
export async function exportHole(
  config: HoleConfig,
  azimuth: number,
  width: number,
  height: number,
  onProgress: (ratio: number) => void
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const engine = new RayEngine(canvas, { fragment: KERR, bloom: 0.34 });
  try {
    await engine.still({ uTime: 8, uMaxSteps: 300, ...holeUniforms(config, azimuth, width / height) }, width, height, 6, onProgress);
    const page = document.createElement("canvas");
    page.width = width;
    page.height = height;
    const ctx = page.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponible");
    ctx.drawImage(canvas, 0, 0);
    const size = Math.round(Math.min(width, height) * 0.017);
    ctx.font = `500 ${size}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    ctx.fillText("blackhole.the42laws.fr", width - size * 1.8, height - size * 1.8);
    return await new Promise<Blob>((resolve, reject) =>
      page.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Export impossible"))), "image/jpeg", 0.93)
    );
  } finally {
    engine.dispose();
  }
}
