"use client";

import { DOCUMENT_MAX_SIDE_PX } from "@/lib/images/specs";

/** Client-Vorverarbeitung — Server komprimiert Belege/Merch erneut auf WebP. */
export async function optimizeClubDocumentImage(file: File): Promise<{
  blob: Blob;
  contentType: string;
}> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(
      "Bild konnte nicht verarbeitet werden. Bitte JPEG, PNG oder WebP wählen (kein HEIC).",
    );
  }

  const srcW = bitmap.width;
  const srcH = bitmap.height;
  const scale = Math.min(1, DOCUMENT_MAX_SIDE_PX / Math.max(srcW, srcH));
  const outW = Math.max(1, Math.round(srcW * scale));
  const outH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Bild konnte nicht verarbeitet werden.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, outW, outH);
  bitmap.close();

  const contentType = "image/webp";
  const targetBytes = 450_000;
  let quality = 0.72;

  for (let i = 0; i < 8; i++) {
    const blob: Blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Bild konnte nicht kodiert werden."))),
        contentType,
        quality,
      );
    });
    if (blob.size <= targetBytes || quality <= 0.4) {
      return { blob, contentType };
    }
    quality -= 0.08;
  }

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Bild konnte nicht kodiert werden."))),
      contentType,
      0.4,
    );
  });
  return { blob, contentType };
}
