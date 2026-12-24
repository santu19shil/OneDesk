import type { PDFDocumentProxy } from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
import { canvasBlob } from "./file-size";
import { pdfAssetOptions } from "./pdf-runtime";

export type Redaction = { page: number; x: number; y: number; w: number; h: number };
export async function openPdf(file: Blob) {
  if (file.size > 100 * 1024 * 1024) throw new Error("Use a PDF under 100 MB.");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ ...pdfAssetOptions, data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const doc = await task.promise;
    if (doc.numPages > 100) throw new Error("Split PDFs over 100 pages first.");
    return { doc, close: () => { void task.destroy(); } };
  } catch (error) { await task.destroy(); throw error; }
}
export async function pdfCanvas(doc: PDFDocumentProxy, index: number, scale: number) {
  const page = await doc.getPage(index), original = page.getViewport({ scale: 1 });
  const safe = Math.min(scale, 8192 / original.width, 8192 / original.height, Math.sqrt(12_000_000 / (original.width * original.height)));
  const viewport = page.getViewport({ scale: safe }), canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
  if (!canvas.getContext("2d")) throw new Error("Canvas is unavailable.");
  try { await page.render({ canvas, viewport }).promise; return canvas; }
  finally { page.cleanup(); }
}
export async function reorderPdf(file: Blob, order: string) {
  const { parsePages } = await import("./pdf-pages");
  const source = await PDFDocument.load(await file.arrayBuffer()), indices = parsePages(order, source.getPageCount());
  if (indices.length !== source.getPageCount()) throw new Error("Include every page once in the desired order.");
  const output = await PDFDocument.create();
  for (const page of await output.copyPages(source, indices)) output.addPage(page);
  return new Blob([new Uint8Array(await output.save())], { type: "application/pdf" });
}
export async function redactPdf(file: Blob, marks: Redaction[]) {
  if (!marks.length) throw new Error("Add at least one redaction.");
  const { doc, close } = await openPdf(file), output = await PDFDocument.create();
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i), viewport = page.getViewport({ scale: 1 });
      const canvas = await pdfCanvas(doc, i, 2.5);
      try {
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#000";
        for (const r of marks.filter(r => r.page === i)) {
          const x = Math.max(0, Math.floor(r.x * canvas.width) - 2), y = Math.max(0, Math.floor(r.y * canvas.height) - 2);
          const right = Math.min(canvas.width, Math.ceil((r.x + r.w) * canvas.width) + 2);
          const bottom = Math.min(canvas.height, Math.ceil((r.y + r.h) * canvas.height) + 2);
          ctx.fillRect(x, y, right - x, bottom - y);
        }
        const image = await output.embedPng(await (await canvasBlob(canvas, "image/png", 1)).arrayBuffer());
        output.addPage([viewport.width, viewport.height]).drawImage(image, { x: 0, y: 0, width: viewport.width, height: viewport.height });
      } finally { canvas.width = canvas.height = 0; }
      await new Promise<void>(r => setTimeout(r, 0));
    }
    return new Blob([new Uint8Array(await output.save())], { type: "application/pdf" });
  } finally { close(); }
}
export async function comparePdfs(a: Blob, b: Blob) {
  const first = await openPdf(a);
  try {
    const second = await openPdf(b);
    try {
      const results: { page: number; changed: number }[] = [];
      for (let i = 1; i <= Math.max(first.doc.numPages, second.doc.numPages); i++) {
        if (i > first.doc.numPages || i > second.doc.numPages) { results.push({ page: i, changed: 100 }); continue; }
        const left = await pdfCanvas(first.doc, i, .75), right = await pdfCanvas(second.doc, i, .75);
        try {
          const w = Math.max(left.width, right.width), h = Math.max(left.height, right.height);
          const sample = (src: HTMLCanvasElement) => {
            const c = document.createElement("canvas"); c.width = w; c.height = h;
            const ctx = c.getContext("2d", { willReadFrequently: true })!;
            ctx.fillStyle = "white"; ctx.fillRect(0, 0, w, h); ctx.drawImage(src, 0, 0);
            return ctx.getImageData(0, 0, w, h).data;
          };
          const x = sample(left), y = sample(right); let different = 0;
          for (let p = 0; p < x.length; p += 4) if (Math.abs(x[p] - y[p]) + Math.abs(x[p + 1] - y[p + 1]) + Math.abs(x[p + 2] - y[p + 2]) > 60) different++;
          results.push({ page: i, changed: Math.round(different / (w * h) * 10000) / 100 });
        } finally { left.width = left.height = right.width = right.height = 0; }
      }
      return results;
    } finally { second.close(); }
  } finally { first.close(); }
}
export async function pdfImages(file: Blob) {
  const { doc, close } = await openPdf(file);
  try {
    const images: { name: string; blob: Blob }[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const canvas = await pdfCanvas(doc, i, 2);
      try { images.push({ name: "page-" + i + ".png", blob: await canvasBlob(canvas, "image/png", 1) }); }
      finally { canvas.width = canvas.height = 0; }
    }
    return images;
  } finally { close(); }
}
