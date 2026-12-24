export type SizeUnit = "KB" | "MB";
export function targetBytes(value: string, unit: SizeUnit) {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || n <= 0) throw new Error("Enter a positive target size.");
  const bytes = Math.floor(n * (unit === "MB" ? 1024 * 1024 : 1024));
  if (bytes < 1 || bytes > 1024 ** 3) throw new Error("Target must be between 1 byte and 1 GB.");
  return bytes;
}
export function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(2) + " MB" : (bytes / 1024).toFixed(1) + " KB";
}
export function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (!blob || blob.type !== type) reject(new Error("This image format is unavailable in your browser."));
    else resolve(blob);
  }, type, quality));
}
export function scaledCanvas(source: HTMLCanvasElement, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas processing is unavailable.");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}
export async function compressImage(source: HTMLCanvasElement, type: string, target: number, progress?: (value: number) => void) {
  let scale = 1;
  for (let step = 0; step < 18; step++) {
    progress?.(Math.min(95, step * 5));
    const canvas = scaledCanvas(source, scale);
    let low = .08, high = .98;
    let best = await canvasBlob(canvas, type, low);
    if (best.size <= target) {
      for (let i = 0; i < 9; i++) {
        const quality = (low + high) / 2;
        const candidate = await canvasBlob(canvas, type, quality);
        if (candidate.size <= target) { best = candidate; low = quality; } else high = quality;
      }
      canvas.width = canvas.height = 0;
      progress?.(100);
      return best;
    }
    const smallestSide = Math.min(canvas.width, canvas.height);
    canvas.width = canvas.height = 0;
    if (smallestSide <= 16) break;
    scale *= Math.min(.8, Math.max(.4, Math.sqrt(target / best.size) * .9));
  }
  throw new Error("The target is too small for a usable image. Increase the target size.");
}
