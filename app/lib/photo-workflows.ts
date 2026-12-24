import { canvasBlob } from "./file-size";

export type Crop = { zoom: number; x: number; y: number; turns: number };
export const defaultCrop = (): Crop => ({ zoom: 1, x: 0, y: 0, turns: 0 });
export type Mask = { width: number; height: number; alpha: Uint8ClampedArray };
export function cropPhoto(source: HTMLCanvasElement, width: number, height: number, crop: Crop): HTMLCanvasElement {
  if (![width, height, crop.zoom].every(Number.isFinite) || width < 1 || height < 1 || width * height > 24_000_000) throw new Error("Output dimensions exceed the supported canvas size.");
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width); canvas.height = Math.round(height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas processing is unavailable.");
  const turns = ((crop.turns % 4) + 4) % 4;
  const sw = turns % 2 ? source.height : source.width, sh = turns % 2 ? source.width : source.height;
  const aspect = width / height, zoom = Math.max(1, crop.zoom);
  const cw = Math.min(sw, sh * aspect) / zoom, ch = cw / aspect;
  const x = (sw - cw) * (1 + Math.max(-1, Math.min(1, crop.x))) / 2;
  const y = (sh - ch) * (1 + Math.max(-1, Math.min(1, crop.y))) / 2;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high"; ctx.scale(canvas.width / cw, canvas.height / ch); ctx.translate(-x, -y);
  if (turns === 1) { ctx.translate(source.height, 0); ctx.rotate(Math.PI / 2); }
  if (turns === 2) { ctx.translate(source.width, source.height); ctx.rotate(Math.PI); }
  if (turns === 3) { ctx.translate(0, source.width); ctx.rotate(3 * Math.PI / 2); }
  ctx.drawImage(source, 0, 0);
  return canvas;
}

// Estimate the studio backdrop from border colors, then remove only matching
// pixels connected to the edge. The editable mask preserves the original image.
export function removeBackdrop(source: HTMLCanvasElement, tolerance: number): Mask {
  const scale = Math.min(1, 700 / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale)); canvas.height = Math.max(1, Math.round(source.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas processing is unavailable.");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { width: w, height: h } = canvas, pixels = ctx.getImageData(0, 0, w, h).data;
  if (w < 3 || h < 3) throw new Error("Image is too small for background removal.");
  const samples: number[][] = [], sides: number[] = [];
  let transparent = 0, sampled = 0;
  function sample(x: number, y: number, side: number) {
    const i = (y * w + x) * 4;
    sampled++;
    if (pixels[i + 3] < 32) { transparent++; return; }
    samples.push([pixels[i], pixels[i + 1], pixels[i + 2]]); sides.push(side);
  }
  for (let y = 0; y < h; y += Math.max(1, Math.floor(h / 80))) {
    sample(0, y, 0); sample(w - 1, y, 1);
  }
  for (let x = 0; x < w; x += Math.max(1, Math.floor(w / 80))) {
    sample(x, 0, 2); sample(x, h - 1, 3);
  }
  // A transparent border already identifies the background. Avoid treating
  // the visible subject's colors as backdrop colors in this case.
  if (transparent > sampled / 2) {
    const alpha = new Uint8ClampedArray(w * h);
    for (let n = 0; n < alpha.length; n++) alpha[n] = pixels[n * 4 + 3] < 32 ? 0 : 255;
    canvas.width = canvas.height = 0;
    return { width: w, height: h, alpha };
  }
  const centers = Array.from({ length: 4 }, (_, i) => [...samples[Math.floor(i * samples.length / 4)]]);
  const dist = (a: number[], r: number, g: number, b: number) => (a[0] - r) ** 2 + (a[1] - g) ** 2 + (a[2] - b) ** 2;
  for (let iteration = 0; iteration < 8; iteration++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (const [r, g, b] of samples) {
      let best = 0;
      for (let k = 1; k < centers.length; k++) if (dist(centers[k], r, g, b) < dist(centers[best], r, g, b)) best = k;
      sums[best][0] += r; sums[best][1] += g; sums[best][2] += b; sums[best][3]++;
    }
    sums.forEach((s, i) => { if (s[3]) centers[i] = s.slice(0, 3).map(v => v / s[3]); });
  }
  // A subject can touch an edge. Retain the dominant border color and
  // additional colors only when they occur across at least three sides.
  const support = centers.map(() => [0, 0, 0, 0]);
  samples.forEach(([r, g, b], index) => {
    let best = 0;
    for (let k = 1; k < centers.length; k++) if (dist(centers[k], r, g, b) < dist(centers[best], r, g, b)) best = k;
    support[best][sides[index]]++;
  });
  const totals = support.map(s => s.reduce((sum, n) => sum + n, 0));
  const primary = totals.indexOf(Math.max(...totals));
  const background = centers.filter((_, i) => i === primary ||
    (totals[i] >= samples.length * .1 && support[i].filter(n => n >= 3).length >= 3));
  const limit = Math.max(5, Math.min(120, tolerance)) ** 2;
  const eligible = new Uint8Array(w * h), visited = new Uint8Array(w * h), queue = new Int32Array(w * h);
  for (let n = 0; n < eligible.length; n++) {
    const i = n * 4;
    if (pixels[i + 3] < 32 || background.some(c => dist(c, pixels[i], pixels[i + 1], pixels[i + 2]) <= limit)) eligible[n] = 1;
  }
  let head = 0, tail = 0;
  const add = (n: number) => { if (eligible[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; } };
  for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1); }
  while (head < tail) {
    const n = queue[head++], x = n % w, y = Math.floor(n / w);
    if (x) add(n - 1); if (x < w - 1) add(n + 1);
    if (y) add(n - w); if (y < h - 1) add(n + w);
  }
  const alpha = new Uint8ClampedArray(w * h);
  for (let n = 0; n < alpha.length; n++) alpha[n] = visited[n] ? 0 : 255;
  canvas.width = canvas.height = 0;
  return { width: w, height: h, alpha };
}
export function compositePhoto(source: HTMLCanvasElement, mask: Mask | undefined, color: string, brightness = 0, contrast = 0, bw = false) {
  const canvas = document.createElement("canvas");
  canvas.width = source.width; canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas processing is unavailable.");
  ctx.filter = `brightness(${100 + brightness}%) contrast(${100 + contrast}%) ${bw ? "grayscale(100%)" : ""}`;
  ctx.drawImage(source, 0, 0); ctx.filter = "none";
  if (mask) {
    const stencil = document.createElement("canvas"); stencil.width = mask.width; stencil.height = mask.height;
    const m = stencil.getContext("2d"); if (!m) throw new Error("Canvas processing is unavailable.");
    const data = m.createImageData(mask.width, mask.height);
    for (let i = 0; i < mask.alpha.length; i++) { data.data[i * 4 + 3] = mask.alpha[i]; }
    m.putImageData(data, 0, 0);
    ctx.globalCompositeOperation = "destination-in"; ctx.drawImage(stencil, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "destination-over"; ctx.fillStyle = color; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "source-over"; stencil.width = stencil.height = 0;
  }
  return canvas;
}
export async function jpegWithin(canvas: HTMLCanvasElement, quality: number, limitKb: string): Promise<Blob> {
  let blob = await canvasBlob(canvas, "image/jpeg", quality);
  if (!limitKb.trim()) return blob;
  const limit = Number(limitKb) * 1024;
  if (!Number.isFinite(limit) || limit < 1024) throw new Error("Enter a JPEG limit of at least 1 KB.");
  if (blob.size <= limit) return blob;
  let low = .05, high = quality;
  blob = await canvasBlob(canvas, "image/jpeg", low);
  if (blob.size > limit) throw new Error("Size limit cannot be met at these dimensions. Increase the limit or reduce dimensions.");
  for (let i = 0; i < 8; i++) {
    const mid = (low + high) / 2, candidate = await canvasBlob(canvas, "image/jpeg", mid);
    if (candidate.size <= limit) { blob = candidate; low = mid; } else high = mid;
  }
  return blob;
}

// Stored ZIP entries avoid recompressing already compressed photographs.
export async function zipPhotos(entries: { name: string; blob: Blob }[]): Promise<Blob> {
  const encoder = new TextEncoder(), local: BlobPart[] = [], central: BlobPart[] = [];
  let offset = 0, centralSize = 0;
  const table = Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0;
  });
  for (const entry of entries) {
    const name = encoder.encode(entry.name.replace(/[\\/\u0000-\u001f]/g, "_").replace(/^\.+/, "_"));
    if (name.length > 65535) throw new Error("A ZIP filename is too long.");
    const data = new Uint8Array(await entry.blob.arrayBuffer());
    let crc = 0xffffffff; for (const byte of data) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8); crc = (crc ^ 0xffffffff) >>> 0;
    const header = new Uint8Array(30 + name.length), v = new DataView(header.buffer);
    v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x800, true); v.setUint32(14, crc, true);
    v.setUint32(18, data.length, true); v.setUint32(22, data.length, true); v.setUint16(26, name.length, true); header.set(name, 30);
    const dir = new Uint8Array(46 + name.length), d = new DataView(dir.buffer);
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint32(16, crc, true);
    d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, name.length, true); d.setUint32(42, offset, true); dir.set(name, 46);
    local.push(header, data); central.push(dir); offset += header.length + data.length; centralSize += dir.length;
    if (offset > 0xffffffff) throw new Error("ZIP exceeds the supported size.");
  }
  const end = new Uint8Array(22), e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, entries.length, true); e.setUint16(10, entries.length, true);
  e.setUint32(12, centralSize, true); e.setUint32(16, offset, true);
  return new Blob([...local, ...central, end], { type: "application/zip" });
}
