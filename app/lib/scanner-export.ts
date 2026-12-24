import { PDFDocument } from "pdf-lib";
import { canvasBlob, renderScan, type Corners, type ScanSettings } from "./document-scanner";

export type ScanPage = {
  id: number; name: string; source: HTMLCanvasElement; thumbnail: HTMLCanvasElement;
  corners: Corners; settings: ScanSettings; detected: boolean;
};
export type PaperSize = "A4" | "Letter" | "Original";
export type Orientation = "Portrait" | "Landscape";

export function thumbnailOf(source: HTMLCanvasElement): HTMLCanvasElement {
  const scale = Math.min(1, 360 / Math.max(source.width, source.height));
  const thumb = document.createElement("canvas");
  thumb.width = Math.max(1, Math.round(source.width * scale));
  thumb.height = Math.max(1, Math.round(source.height * scale));
  const ctx = thumb.getContext("2d");
  if (!ctx) throw new Error("Canvas processing is unavailable.");
  ctx.drawImage(source, 0, 0, thumb.width, thumb.height);
  return thumb;
}
export async function exportPage(page: ScanPage, type: "jpg" | "png"): Promise<Blob> {
  const rendered = renderScan(page.source, page.corners, page.settings, 1800);
  try { return await canvasBlob(rendered, type === "jpg" ? "image/jpeg" : "image/png"); }
  finally { rendered.width = rendered.height = 0; }
}
export async function exportPdf(pages: ScanPage[], paper: PaperSize, orientation: Orientation): Promise<Blob> {
  if (!pages.length) throw new Error("Add at least one page.");
  const pdf = await PDFDocument.create();
  for (const page of pages) {
    const rendered = renderScan(page.source, page.corners, page.settings, 1800);
    try {
      const blob = await canvasBlob(rendered, "image/jpeg");
      const image = await pdf.embedJpg(await blob.arrayBuffer());
      let [w, h] = paper === "A4" ? [595.28, 841.89] : paper === "Letter" ? [612, 792] : [image.width * .75, image.height * .75];
      if ((orientation === "Portrait" && w > h) || (orientation === "Landscape" && h > w)) [w, h] = [h, w];
      const sheet = pdf.addPage([w, h]);
      const scale = Math.min(w / image.width, h / image.height);
      const width = image.width * scale, height = image.height * scale;
      sheet.drawImage(image, { x: (w - width) / 2, y: (h - height) / 2, width, height });
    } finally { rendered.width = rendered.height = 0; }
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
