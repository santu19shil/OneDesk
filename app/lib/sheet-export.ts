import { canvasBlob } from "./file-size";
import { cropPhoto } from "./photo-workflows";
import type { StudioPhoto } from "@/components/studio-photos";
import type { Placement, SheetSpec } from "./print-workflows";

export type SheetStyle = { spec: SheetSpec; dpi: number; color: string; cutLines: boolean };
const mmToPt = (mm: number) => mm * 72 / 25.4;
function pixels(mm: number, dpi: number) { return Math.max(1, Math.round(mm / 25.4 * dpi)); }
function rgb(hex: string) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
}
export function renderSheet(photos: StudioPhoto[], placements: Placement[], sheet: number, style: SheetStyle, dpi: number) {
  const w = pixels(style.spec.width, dpi), h = pixels(style.spec.height, dpi);
  if (w * h > 24_000_000 || w > 8192 || h > 8192) throw new Error("Sheet exceeds the browser memory limit. Reduce DPI or paper size.");
  const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas processing is unavailable.");
  ctx.fillStyle = style.color; ctx.fillRect(0, 0, w, h);
  const scale = dpi / 25.4;
  for (const p of placements.filter(p => p.sheet === sheet)) {
    const photo = photos.find(v => v.id === p.customer); if (!photo) continue;
    const image = cropPhoto(photo.source, pixels(p.w, dpi), pixels(p.h, dpi), photo.crop);
    ctx.drawImage(image, p.x * scale, p.y * scale, p.w * scale, p.h * scale);
    image.width = image.height = 0;
    if (style.cutLines) { ctx.strokeStyle = "#666666"; ctx.lineWidth = Math.max(1, dpi / 150); ctx.strokeRect(p.x * scale, p.y * scale, p.w * scale, p.h * scale); }
  }
  return canvas;
}
export async function sheetPdf(photos: StudioPhoto[], placements: Placement[], style: SheetStyle, cancelled = () => false) {
  const { PDFDocument, rgb: pdfRgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const embeddedPhotos = new Map<number, Awaited<ReturnType<typeof pdf.embedJpg>>>();
  const count = placements.reduce((n, p) => Math.max(n, p.sheet + 1), 0);
  for (let sheet = 0; sheet < count; sheet++) {
    if (cancelled()) throw new Error("Export cancelled.");
    const page = pdf.addPage([mmToPt(style.spec.width), mmToPt(style.spec.height)]);
    page.drawRectangle({ x: 0, y: 0, width: mmToPt(style.spec.width), height: mmToPt(style.spec.height), color: pdfRgb(...rgb(style.color)) });
    for (const p of placements.filter(p => p.sheet === sheet)) {
      const photo = photos.find(v => v.id === p.customer); if (!photo) continue;
      let embedded = embeddedPhotos.get(photo.id);
      if (!embedded) {
        const image = cropPhoto(photo.source, pixels(p.w, style.dpi), pixels(p.h, style.dpi), photo.crop);
        try {
          const blob = await canvasBlob(image, "image/jpeg", .97);
          embedded = await pdf.embedJpg(await blob.arrayBuffer());
          embeddedPhotos.set(photo.id, embedded);
        } finally { image.width = image.height = 0; }
      }
      {
        const bounds = { x: mmToPt(p.x), y: mmToPt(style.spec.height - p.y - p.h), width: mmToPt(p.w), height: mmToPt(p.h) };
        page.drawImage(embedded, bounds);
        if (style.cutLines) page.drawRectangle({ ...bounds, borderWidth: .3, borderColor: pdfRgb(.4, .4, .4) });
      }
    }
    await new Promise<void>(r => setTimeout(r, 0));
  }
  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
// Canvas encoders commonly write 96 DPI. Set PNG pHYs / JPEG JFIF density.
export async function withDpi(blob: Blob, dpi: number): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (blob.type === "image/jpeg") {
    const header = new Uint8Array([255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0]);
    const hasJfif = bytes[2] === 255 && bytes[3] === 224 && String.fromCharCode(...bytes.slice(6, 11)) === "JFIF\0";
    const start = hasJfif ? 4 + (bytes[4] << 8 | bytes[5]) : 2;
    return new Blob([bytes.slice(0, 2), header, bytes.slice(start)], { type: blob.type });
  }
  if (blob.type !== "image/png") return blob;
  const chunk = new Uint8Array(21), view = new DataView(chunk.buffer);
  view.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4);
  const ppm = Math.round(dpi / .0254); view.setUint32(8, ppm); view.setUint32(12, ppm); chunk[16] = 1;
  let crc = 0xffffffff;
  for (const b of chunk.slice(4, 17)) { crc ^= b; for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1; }
  view.setUint32(17, (crc ^ 0xffffffff) >>> 0);
  const parts: BlobPart[] = [bytes.slice(0, 8)];
  for (let i = 8; i + 12 <= bytes.length;) {
    const length = new DataView(bytes.buffer, i, 4).getUint32(0), end = i + length + 12;
    if (end > bytes.length) throw new Error("Invalid PNG output.");
    const type = String.fromCharCode(...bytes.slice(i + 4, i + 8));
    if (type !== "pHYs") parts.push(bytes.slice(i, end));
    if (type === "IHDR") parts.push(chunk);
    i = end;
  }
  return new Blob(parts, { type: blob.type });
}
export async function sheetImage(photos: StudioPhoto[], placements: Placement[], sheet: number, style: SheetStyle, format: "png" | "jpeg") {
  const canvas = renderSheet(photos, placements, sheet, style, style.dpi);
  try { return await withDpi(await canvasBlob(canvas, "image/" + format, .97), style.dpi); }
  finally { canvas.width = canvas.height = 0; }
}
export async function printSheets(photos: StudioPhoto[], placements: Placement[], style: SheetStyle, cancelled = () => false) {
  const count = placements.reduce((n, p) => Math.max(n, p.sheet + 1), 0), urls: string[] = [];
  const frame = document.createElement("iframe"); frame.title = "Print sheet preview"; frame.className = "studio-print-frame";
  try {
    for (let i = 0; i < count; i++) {
      if (cancelled()) throw new Error("Print cancelled.");
      urls.push(URL.createObjectURL(await sheetImage(photos, placements, i, style, "png")));
    }
    if (cancelled()) throw new Error("Print cancelled.");
    const { width, height } = style.spec;
    frame.srcdoc = `<!doctype html><html><head><title>Photo sheets</title><style>@page{size:${width}mm ${height}mm;margin:0}html,body{margin:0;padding:0}img{display:block;width:${width}mm;height:${height}mm;break-after:page}img:last-child{break-after:auto}</style></head><body>${urls.map(url => `<img src="${url}" alt="Photo sheet">`).join("")}</body></html>`;
    frame.onload = async () => {
      const win = frame.contentWindow;
      if (!win) return;
      await Promise.all(Array.from(frame.contentDocument?.images ?? []).map(img => img.decode().catch(() => {})));
      const clean = () => { frame.remove(); urls.forEach(url => URL.revokeObjectURL(url)); };
      if (cancelled()) { clean(); return; }
      win.addEventListener("afterprint", clean, { once: true });
      win.focus(); win.print(); window.setTimeout(clean, 120000);
    };
    document.body.appendChild(frame);
  } catch (error) { frame.remove(); urls.forEach(url => URL.revokeObjectURL(url)); throw error; }
}
