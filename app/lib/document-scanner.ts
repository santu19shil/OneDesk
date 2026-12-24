export type Point = { x: number; y: number };
export type Corners = [Point, Point, Point, Point]; // top-left, top-right, bottom-right, bottom-left
export type ScanMode = "original" | "bw" | "gray" | "color";
export type ScanSettings = {
  mode: ScanMode; brightness: number; contrast: number; shadows: boolean; sharpen: boolean;
};
export const defaultSettings: ScanSettings = {
  mode: "color", brightness: 0, contrast: 15, shadows: true, sharpen: true,
};
export const fullCorners = (): Corners => [
  { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
];
export function movePage<T>(pages: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || from >= pages.length || to >= pages.length || from === to) return pages;
  const next = [...pages];
  const [page] = next.splice(from, 1);
  next.splice(to, 0, page);
  return next;
}

export function canvasAt(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}
export function videoFrame(video: HTMLVideoElement): HTMLCanvasElement {
  if (!video.videoWidth || !video.videoHeight) throw new Error("Camera is not ready yet.");
  const scale = Math.min(1, 1800 / Math.max(video.videoWidth, video.videoHeight));
  const frame = canvasAt(video.videoWidth * scale, video.videoHeight * scale);
  context(frame).drawImage(video, 0, 0, frame.width, frame.height);
  return frame;
}
function context(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas processing is unavailable in this browser.");
  return ctx;
}
export function validCorners(points: Corners): boolean {
  let area = 0;
  for (let i = 0; i < 4; i++) {
    const a = points[i], b = points[(i + 1) % 4], c = points[(i + 2) % 4];
    if (a.x < 0 || a.x > 1 || a.y < 0 || a.y > 1 ||
      (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) < .002) return false;
    area += a.x * b.y - b.x * a.y;
  }
  return area > .02;
}

// Find strong, distributed edges in a small luminance image. Fall back to the
// full frame when the candidate does not form a convincing quadrilateral.
export function detectCorners(source: HTMLCanvasElement): Corners | null {
  const scale = Math.min(1, 320 / Math.max(source.width, source.height));
  const small = canvasAt(source.width * scale, source.height * scale);
  const ctx = context(small);
  ctx.drawImage(source, 0, 0, small.width, small.height);
  const { width: w, height: h } = small;
  if (w < 12 || h < 12) return null;
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < gray.length; i++) gray[i] = .299 * pixels[i * 4] + .587 * pixels[i * 4 + 1] + .114 * pixels[i * 4 + 2];
  const candidates: { x: number; y: number; strength: number }[] = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x;
    const strength = Math.abs(gray[i + 2] - gray[i - 2]) + Math.abs(gray[i + 2 * w] - gray[i - 2 * w]);
    if (strength > 85) candidates.push({ x: x / (w - 1), y: y / (h - 1), strength });
  }
  if (candidates.length < 40) return null;
  // Prefer points near each image corner, balancing edge strength and distance.
  const targets = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const points = targets.map(([tx, ty]) => {
    let best = candidates[0], score = Infinity;
    for (const p of candidates) {
      const s = (p.x - tx) ** 2 + (p.y - ty) ** 2 - Math.min(p.strength, 300) / 15000;
      if (s < score) { score = s; best = p; }
    }
    return { x: best.x, y: best.y };
  }) as Corners;
  if (!validCorners(points) || points.some(p => p.x < .015 || p.x > .985 || p.y < .015 || p.y > .985)) return null;
  const area = points.reduce((sum, p, i) => sum + p.x * points[(i + 1) % 4].y - points[(i + 1) % 4].x * p.y, 0) / 2;
  return area > .2 ? points : null;
}

// Solve a projective mapping from the unit output rectangle into the source.
function homography(points: Corners): number[] {
  const matrix: number[][] = [];
  const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  uv.forEach(([u, v], i) => {
    const { x, y } = points[i];
    matrix.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x]);
    matrix.push([0, 0, 0, u, v, 1, -u * y, -v * y, y]);
  });
  for (let i = 0; i < 8; i++) {
    let pivot = i;
    for (let j = i + 1; j < 8; j++) if (Math.abs(matrix[j][i]) > Math.abs(matrix[pivot][i])) pivot = j;
    [matrix[i], matrix[pivot]] = [matrix[pivot], matrix[i]];
    const divisor = matrix[i][i];
    if (Math.abs(divisor) < 1e-8) throw new Error("Adjust the crop corners before continuing.");
    for (let k = i; k <= 8; k++) matrix[i][k] /= divisor;
    for (let j = 0; j < 8; j++) if (j !== i) {
      const factor = matrix[j][i];
      for (let k = i; k <= 8; k++) matrix[j][k] -= factor * matrix[i][k];
    }
  }
  return matrix.map(row => row[8]);
}
export function renderScan(source: HTMLCanvasElement, corners: Corners, settings: ScanSettings, maxSide: number): HTMLCanvasElement {
  if (!validCorners(corners)) throw new Error("Adjust the crop corners before continuing.");
  const distance = (a: Point, b: Point) => Math.hypot((a.x - b.x) * source.width, (a.y - b.y) * source.height);
  const width = Math.max(distance(corners[0], corners[1]), distance(corners[3], corners[2]));
  const height = Math.max(distance(corners[0], corners[3]), distance(corners[1], corners[2]));
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const output = canvasAt(width * scale, height * scale);
  const ctx = context(output), sw = source.width, sh = source.height;
  const input = context(source).getImageData(0, 0, sw, sh).data;
  const image = ctx.createImageData(output.width, output.height), data = image.data;
  const m = homography(corners), w = output.width, h = output.height;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / Math.max(1, w - 1), v = y / Math.max(1, h - 1);
    const d = m[6] * u + m[7] * v + 1;
    const sx = Math.max(0, Math.min(sw - 1, (m[0] * u + m[1] * v + m[2]) / d * (sw - 1)));
    const sy = Math.max(0, Math.min(sh - 1, (m[3] * u + m[4] * v + m[5]) / d * (sh - 1)));
    const x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1);
    const dx = sx - x0, dy = sy - y0, out = (y * w + x) * 4;
    for (let c = 0; c < 3; c++) data[out + c] =
      input[(y0 * sw + x0) * 4 + c] * (1 - dx) * (1 - dy) +
      input[(y0 * sw + x1) * 4 + c] * dx * (1 - dy) +
      input[(y1 * sw + x0) * 4 + c] * (1 - dx) * dy +
      input[(y1 * sw + x1) * 4 + c] * dx * dy;
    data[out + 3] = 255;
  }
  if (settings.mode !== "original" || settings.brightness || settings.contrast || settings.shadows || settings.sharpen) {
    let lighting: Uint8ClampedArray | null = null;
    const lw = 32, lh = 32;
    if (settings.shadows) {
      ctx.putImageData(image, 0, 0);
      const light = canvasAt(lw, lh), lc = context(light);
      lc.drawImage(output, 0, 0, lw, lh);
      lighting = lc.getImageData(0, 0, lw, lh).data;
    }
    const contrast = (259 * (settings.contrast + 255)) / (255 * (259 - settings.contrast));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (lighting) {
        const li = (Math.min(lh - 1, Math.floor(y / h * lh)) * lw + Math.min(lw - 1, Math.floor(x / w * lw))) * 4;
        const light = .299 * lighting[li] + .587 * lighting[li + 1] + .114 * lighting[li + 2];
        const gain = Math.min(1.45, 235 / Math.max(150, light));
        for (let c = 0; c < 3; c++) data[i + c] *= gain;
      }
      if (settings.mode === "gray" || settings.mode === "bw") {
        const gray = .299 * data[i] + .587 * data[i + 1] + .114 * data[i + 2];
        for (let c = 0; c < 3; c++) data[i + c] = gray;
      }
      for (let c = 0; c < 3; c++) {
        const value = contrast * (data[i + c] - 128) + 128 + settings.brightness;
        data[i + c] = settings.mode === "bw" ? (value < 155 ? 0 : 255) : value;
      }
    }
    if (settings.sharpen && settings.mode !== "bw") {
      const before = new Uint8ClampedArray(data);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        for (let c = 0; c < 3; c++) data[i + c] = 1.6 * before[i + c] - .15 *
          (before[i - 4 + c] + before[i + 4 + c] + before[i - w * 4 + c] + before[i + w * 4 + c]);
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return output;
}

export async function decodeScan(file: File): Promise<HTMLCanvasElement> {
  if (file.size > 20 * 1024 * 1024 || !file.size) throw new Error("Choose a non-empty image under 20 MB.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const webp = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!jpeg && !png && !webp) throw new Error("Choose a JPG, PNG or WebP image.");
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error("This image could not be decoded."); }
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 50_000_000) throw new Error("Image dimensions are too large.");
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = canvasAt(bitmap.width * scale, bitmap.height * scale);
    const ctx = context(canvas);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally { bitmap.close(); }
}
export function rotateScan(source: HTMLCanvasElement): HTMLCanvasElement {
  const result = canvasAt(source.height, source.width), ctx = context(result);
  ctx.translate(result.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(source, 0, 0);
  return result;
}
export function canvasBlob(canvas: HTMLCanvasElement, type: string, quality = .97): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Image export failed.")), type, quality));
}
