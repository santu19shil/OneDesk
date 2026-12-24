import { PDFDocument } from "pdf-lib";
import { canvasBlob, scaledCanvas } from "./file-size";
import { pdfAssetOptions } from "./pdf-runtime";

export async function compressPdf(file: File, limit: number, progress: (value: number) => void) {
  try { await PDFDocument.load(await file.arrayBuffer()); }
  catch (error) {
    if (error instanceof Error && /encrypt|password/i.test(error.message)) throw new Error("This PDF is password-protected. Use an unlocked copy.");
    throw new Error("This file could not be read as a PDF.");
  }
  if (file.size <= limit) { progress(100); return file; }
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ ...pdfAssetOptions, data: new Uint8Array(await file.arrayBuffer()) });
  const pages: { canvas: HTMLCanvasElement; width: number; height: number }[] = [];
  try {
    const doc = await task.promise;
    if (doc.numPages > 40) throw new Error("Size compression supports up to 40 pages. Split the PDF first.");
    let pixels = 0;
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const original = page.getViewport({ scale: 1 });
      const remaining = 24000000 - pixels;
      const scale = Math.min(1.5, 8192 / original.width, 8192 / original.height,
        Math.sqrt(remaining / ((doc.numPages - i + 1) * original.width * original.height)));
      if (!Number.isFinite(scale) || scale < .1) throw new Error("This PDF is too large to render safely. Split it first.");
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas processing is unavailable.");
      pages.push({ canvas, width: original.width, height: original.height });
      pixels += canvas.width * canvas.height;
      await page.render({ canvas, viewport }).promise;
      page.cleanup();
      progress(Math.round(35 * i / doc.numPages));
    }
    for (let scale = 1, round = 0; round < 5; round++, scale *= .7) {
      let low = .1, high = .9;
      let best: Uint8Array | null = null;
      for (let attempt = 0; attempt < 8; attempt++) {
        const quality = attempt === 0 ? low : (low + high) / 2;
        const output = await PDFDocument.create();
        for (const item of pages) {
          const canvas = scaledCanvas(item.canvas, scale, true);
          try {
            const blob = await canvasBlob(canvas, "image/jpeg", quality);
            const image = await output.embedJpg(await blob.arrayBuffer());
            output.addPage([item.width, item.height]).drawImage(image, { x: 0, y: 0, width: item.width, height: item.height });
          } finally { canvas.width = canvas.height = 0; }
        }
        const bytes = await output.save();
        progress(Math.min(95, 35 + Math.round((round * 8 + attempt + 1) * 60 / 40)));
        if (bytes.byteLength <= limit) { best = bytes; low = quality; }
        else {
          high = quality;
          if (attempt === 0) break;
        }
      }
      if (best) { progress(100); return new Blob([new Uint8Array(best)], { type: "application/pdf" }); }
    }
    throw new Error("The target could not be reached at usable resolution. Increase the target size.");
  } catch (error) {
    if (error instanceof Error && error.name === "PasswordException") throw new Error("This PDF is password-protected. Use an unlocked copy.");
    throw error;
  } finally {
    for (const item of pages) item.canvas.width = item.canvas.height = 0;
    await task.destroy();
  }
}
