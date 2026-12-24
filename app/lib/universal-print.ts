import { parsePages } from "./pdf-pages";
import { paperMm } from "./print-workflows";
import { canvasBlob } from "./file-size";
import { pdfAssetOptions } from "./pdf-runtime";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";

export type PrintInput = { name: string; blob: Blob; widthMm?: number };
export type PrintPage = { width: number; height: number; name: string } & (
  { kind: "pdf"; doc: PDFDocumentProxy; index: number } |
  { kind: "image"; image: HTMLCanvasElement } |
  { kind: "text"; lines: string[] }
);
export type PrintSession = { pages: PrintPage[]; dispose: () => void };
export type PrintSettings = {
  paper: keyof typeof paperMm | "Custom" | "Original"; customW: number; customH: number;
  orientation: "Portrait" | "Landscape"; copies: number; color: "Color" | "Black & White";
  range: string; perSheet: number; scale: "Actual size" | "Fit" | "Shrink" | "Custom"; percent: number;
  margins: "Default" | "None" | "Minimum" | "Custom"; marginMm: number; collated: boolean;
  booklet: boolean;
};
export const defaultPrintSettings: PrintSettings = {
  paper: "A4", customW: 210, customH: 297, orientation: "Portrait", copies: 1, color: "Color",
  range: "", perSheet: 1, scale: "Shrink", percent: 100, margins: "Default", marginMm: 10, collated: true, booklet: false,
};
const pt = (mm: number) => mm * 72 / 25.4;
export async function loadPrintSession(inputs: PrintInput[], cancelled = () => false): Promise<PrintSession> {
  const pages: PrintPage[] = [], cleanup: (() => void)[] = [];
  const dispose = () => { cleanup.splice(0).forEach(fn => fn()); };
  if (inputs.length > 30 || inputs.reduce((n, f) => n + f.blob.size, 0) > 100 * 1024 * 1024) throw new Error("Use up to 30 files and 100 MB per job.");
  const check = () => { if (cancelled()) throw new Error("Loading cancelled."); if (pages.length > 100) throw new Error("Limit print jobs to 100 source pages."); };
  try {
    for (const input of inputs) {
      check();
      if (/\.pdf$/i.test(input.name) || input.blob.type === "application/pdf") {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const task = pdfjs.getDocument({ ...pdfAssetOptions, data: new Uint8Array(await input.blob.arrayBuffer()) });
        cleanup.push(() => { void task.destroy(); });
        const doc = await task.promise;
        if (pages.length + doc.numPages > 100) throw new Error("Limit print jobs to 100 source pages.");
        for (let index = 1; index <= doc.numPages; index++) {
          check();
          const page = await doc.getPage(index), viewport = page.getViewport({ scale: 1 });
          pages.push({ kind: "pdf", doc, index, width: viewport.width, height: viewport.height, name: input.name + " · " + index });
        }
      } else if (/\.(jpe?g|png|webp)$/i.test(input.name) || /^image\/(jpeg|png|webp)$/.test(input.blob.type)) {
        const image = await createImageBitmap(input.blob);
        try {
          if (image.width * image.height > 50_000_000) throw new Error("Image dimensions are too large.");
          const scale = Math.min(1, 3000 / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
          const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas is unavailable.");
          ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          cleanup.push(() => { canvas.width = canvas.height = 0; });
          // Image files have no reliable physical size. Fit to the chosen paper by default.
          const width = input.widthMm && Number.isFinite(input.widthMm) && input.widthMm >= 5 && input.widthMm <= 1000 ? pt(input.widthMm) : canvas.width * .75;
          pages.push({ kind: "image", image: canvas, width, height: width * canvas.height / canvas.width, name: input.name });
        } finally { image.close(); }
      } else if (/\.txt$/i.test(input.name) || input.blob.type.startsWith("text/plain")) {
        if (input.blob.size > 1_000_000) throw new Error("Text documents must be under 1 MB.");
        const text = await input.blob.text(), measure = document.createElement("canvas").getContext("2d");
        if (!measure) throw new Error("Canvas is unavailable.");
        measure.font = "11px sans-serif";
        const lines: string[] = [];
        for (const paragraph of text.split(/\r?\n/)) {
          let line = "";
          for (const word of paragraph.split(/\s+/)) {
            const next = line ? line + " " + word : word;
            if (measure.measureText(next).width <= pt(186)) { line = next; continue; }
            if (line) { lines.push(line); line = ""; }
            for (const char of Array.from(word)) {
              if (line && measure.measureText(line + char).width > pt(186)) { lines.push(line); line = ""; }
              line += char;
            }
          }
          lines.push(line);
        }
        for (let i = 0; i < lines.length; i += 55) {
          pages.push({ kind: "text", lines: lines.slice(i, i + 55), width: pt(210), height: pt(297), name: input.name + " · " + (Math.floor(i / 55) + 1) }); check();
        }
      } else throw new Error("Choose PDF, JPG, PNG, WebP or plain text files.");
      check();
    }
    return { pages, dispose };
  } catch (error) { dispose(); throw error; }
}
export function printPlan(pages: PrintPage[], settings: PrintSettings) {
  if (!pages.length) throw new Error("Add a document first.");
  const s = settings;
  if (!Number.isInteger(s.copies) || s.copies < 1 || s.copies > 50 || ![1, 2, 4, 6, 8, 9, 16].includes(s.perSheet)) throw new Error("Choose valid copies and pages per sheet.");
  let [width, height] = s.paper === "Original" ? [pages[0].width, pages[0].height] :
    s.paper === "Custom" ? [pt(s.customW), pt(s.customH)] : paperMm[s.paper].map(pt);
  if (![width, height].every(n => Number.isFinite(n) && n >= pt(20) && n <= pt(1000))) throw new Error("Paper dimensions must be 20–1,000 mm.");
  if ((s.orientation === "Portrait" && width > height) || (s.orientation === "Landscape" && height > width)) [width, height] = [height, width];
  if (s.booklet && (s.orientation !== "Landscape" || s.perSheet !== 2)) throw new Error("Booklets require landscape and two pages per side.");
  const margin = pt(s.margins === "None" ? 0 : s.margins === "Minimum" ? 3 : s.margins === "Default" ? 10 : s.marginMm);
  if (!Number.isFinite(margin) || margin < 0 || width <= 2 * margin || height <= 2 * margin) throw new Error("Margins leave no printable area.");
  if (s.scale === "Custom" && (!Number.isFinite(s.percent) || s.percent < 10 || s.percent > 200)) throw new Error("Custom scaling must be 10–200%.");
  const indices = s.range.trim() ? parsePages(s.range, pages.length) : pages.map((_, i) => i);
  const groups: number[][] = [];
  if (s.booklet) {
    const padded = [...indices];
    while (padded.length % 4) padded.push(-1);
    for (let i = 0; i < padded.length / 2; i += 2) {
      groups.push([padded[padded.length - 1 - i], padded[i]], [padded[i + 1], padded[padded.length - 2 - i]]);
    }
  } else for (let i = 0; i < indices.length; i += s.perSheet) groups.push(indices.slice(i, i + s.perSheet));
  if (groups.length * s.copies > 100) throw new Error("Limit output to 100 sheets per job.");
  const sheets = s.collated || s.booklet ? Array.from({ length: s.copies }, () => groups).flat() : groups.flatMap(g => Array.from({ length: s.copies }, () => g));
  return { width, height, margin, sheets };
}
async function renderPage(page: PrintPage, maxW: number, maxH: number, tasks: Set<RenderTask>) {
  const scale = Math.min(6, maxW / page.width, maxH / page.height, Math.sqrt(12_000_000 / (page.width * page.height)));
  const canvas = document.createElement("canvas");
  const viewport = page.kind === "pdf" ? (await page.doc.getPage(page.index)).getViewport({ scale }) : null;
  canvas.width = Math.max(1, Math.ceil(viewport?.width ?? page.width * scale)); canvas.height = Math.max(1, Math.ceil(viewport?.height ?? page.height * scale));
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas is unavailable.");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (page.kind === "pdf") {
    const pdfPage = await page.doc.getPage(page.index);
    const task = pdfPage.render({ canvas, viewport: viewport! }); tasks.add(task);
    try { await task.promise; } finally { tasks.delete(task); pdfPage.cleanup(); }
  } else if (page.kind === "image") ctx.drawImage(page.image, 0, 0, canvas.width, canvas.height);
  else {
    ctx.scale(scale, scale); ctx.fillStyle = "#111"; ctx.font = "11px sans-serif"; ctx.textBaseline = "top";
    page.lines.forEach((line, i) => ctx.fillText(line, pt(12), pt(12) + i * 14));
  }
  return canvas;
}
export async function renderPrintSheet(pages: PrintPage[], settings: PrintSettings, sheet: number, dpi: number, tasks = new Set<RenderTask>()) {
  const plan = printPlan(pages, settings), indices = plan.sheets[sheet];
  if (!indices) throw new Error("Sheet is unavailable.");
  const factor = dpi / 72, w = Math.round(plan.width * factor), h = Math.round(plan.height * factor);
  if (w * h > 24_000_000 || w > 8192 || h > 8192) throw new Error("Paper exceeds the safe rendering size. Choose a smaller paper size.");
  const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: settings.color === "Black & White" });
  if (!ctx) throw new Error("Canvas is unavailable.");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
  const cols = settings.perSheet === 1 ? 1 : Math.min(settings.perSheet, Math.ceil(Math.sqrt(settings.perSheet * (w / h))));
  const rows = Math.ceil(settings.perSheet / cols);
  const margin = plan.margin * factor, cellW = (w - 2 * margin) / cols, cellH = (h - 2 * margin) / rows;
  if (cellW <= 0 || cellH <= 0) throw new Error("Margins leave no space for pages.");
  try {
    for (let i = 0; i < indices.length; i++) {
      if (indices[i] < 0) continue;
      const page = pages[indices[i]], fit = Math.min(cellW / (page.width * factor), cellH / (page.height * factor));
      const scale = settings.scale === "Fit" ? fit : settings.scale === "Shrink" ? Math.min(1, fit) : settings.scale === "Custom" ? settings.percent / 100 : 1;
      if (scale > fit + .001) throw new Error("Actual or custom size exceeds its cell. Choose Fit or Shrink, reduce margins, or change paper.");
      const dw = page.width * factor * scale, dh = page.height * factor * scale;
      const image = await renderPage(page, Math.max(1, dw), Math.max(1, dh), tasks);
      ctx.drawImage(image, (i % cols) * cellW + margin + (cellW - dw) / 2, Math.floor(i / cols) * cellH + margin + (cellH - dh) / 2, dw, dh);
      image.width = image.height = 0;
    }
    if (settings.color === "Black & White") {
      const data = ctx.getImageData(0, 0, w, h);
      for (let i = 0; i < data.data.length; i += 4) {
        const gray = .299 * data.data[i] + .587 * data.data[i + 1] + .114 * data.data[i + 2];
        data.data[i] = data.data[i + 1] = data.data[i + 2] = gray;
      }
      ctx.putImageData(data, 0, 0);
    }
    return canvas;
  } catch (error) { canvas.width = canvas.height = 0; throw error; }
}
export async function printPdf(pages: PrintPage[], settings: PrintSettings, cancelled = () => false, dpi = 300) {
  const { PDFDocument } = await import("pdf-lib"), pdf = await PDFDocument.create(), plan = printPlan(pages, settings);
  for (let i = 0; i < plan.sheets.length; i++) {
    if (cancelled()) throw new Error("Print preparation cancelled.");
    const canvas = await renderPrintSheet(pages, settings, i, dpi);
    try {
      const image = await pdf.embedJpg(await (await canvasBlob(canvas, "image/jpeg", .97)).arrayBuffer());
      pdf.addPage([plan.width, plan.height]).drawImage(image, { x: 0, y: 0, width: plan.width, height: plan.height });
    } finally { canvas.width = canvas.height = 0; }
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
