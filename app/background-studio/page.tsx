"use client";

import { useEffect, useRef, useState } from "react";
import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import { CropControls, PhotoPreview, PhotoUpload, useStudioPhotos, type StudioPhoto } from "@/components/studio-photos";
import { compositePhoto, cropPhoto, jpegWithin, removeBackdrop, zipPhotos, type Mask } from "@/lib/photo-workflows";
import { canvasBlob } from "@/lib/file-size";
import { downloadBlob } from "@/lib/download";
import { WorkspaceLinks } from "@/components/workspace-links";
import { PrintStudioButton } from "@/components/universal-print";

function blankMask(source: HTMLCanvasElement): Mask {
  const scale = Math.min(1, 700 / Math.max(source.width, source.height));
  const width = Math.max(1, Math.round(source.width * scale)), height = Math.max(1, Math.round(source.height * scale));
  return { width, height, alpha: new Uint8ClampedArray(width * height).fill(255) };
}
function MaskEditor({ photo, mask, color, onMask }: { photo: StudioPhoto; mask?: Mask; color: string; onMask: (mask: Mask) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), stroke = useRef<{ mask: Mask; x: number; y: number } | null>(null);
  const [compare, setCompare] = useState(false), [brush, setBrush] = useState<"remove" | "restore">("remove"), [size, setSize] = useState(5);
  const [cursor, setCursor] = useState({ x: .5, y: .5 });
  function draw(m?: Mask) {
    const target = canvas.current; if (!target) return;
    const scale = Math.min(1, 700 / Math.max(photo.source.width, photo.source.height));
    target.width = Math.max(1, Math.round(photo.source.width * scale)); target.height = Math.max(1, Math.round(photo.source.height * scale));
    const ctx = target.getContext("2d"); if (!ctx) return;
    if (compare || !m) { ctx.drawImage(photo.source, 0, 0, target.width, target.height); return; }
    const reduced = document.createElement("canvas");
    reduced.width = target.width; reduced.height = target.height;
    reduced.getContext("2d")?.drawImage(photo.source, 0, 0, reduced.width, reduced.height);
    const rendered = compositePhoto(reduced, m, color);
    ctx.drawImage(rendered, 0, 0); rendered.width = rendered.height = reduced.width = reduced.height = 0;
  }
  useEffect(() => { draw(mask); /* Draw when the image or mask changes. */ }, [photo.source, mask, color, compare]); // eslint-disable-line react-hooks/exhaustive-deps
  function paint(e: React.PointerEvent<HTMLCanvasElement>, start: boolean) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)), y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    if (start) {
      const base = mask ?? blankMask(photo.source);
      stroke.current = { mask: { ...base, alpha: new Uint8ClampedArray(base.alpha) }, x, y };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const s = stroke.current; if (!s) return;
    const { width: w, height: h, alpha } = s.mask;
    const distance = Math.hypot((x - s.x) * w, (y - s.y) * h), steps = Math.max(1, Math.ceil(distance / 3));
    const radius = Math.max(2, Math.min(w, h) * size / 100);
    for (let k = 0; k <= steps; k++) {
      const cx = (s.x + (x - s.x) * k / steps) * (w - 1), cy = (s.y + (y - s.y) * k / steps) * (h - 1);
      for (let yy = Math.max(0, Math.floor(cy - radius)); yy < Math.min(h, Math.ceil(cy + radius)); yy++)
        for (let xx = Math.max(0, Math.floor(cx - radius)); xx < Math.min(w, Math.ceil(cx + radius)); xx++)
          if ((xx - cx) ** 2 + (yy - cy) ** 2 <= radius ** 2) alpha[yy * w + xx] = brush === "remove" ? 0 : 255;
    }
    s.x = x; s.y = y; draw(s.mask);
  }
  function finish() { if (stroke.current) { onMask(stroke.current.mask); stroke.current = null; } }
  function keyboardPaint() {
    const base = mask ?? blankMask(photo.source), alpha = new Uint8ClampedArray(base.alpha);
    const cx = cursor.x * (base.width - 1), cy = cursor.y * (base.height - 1);
    const radius = Math.max(2, Math.min(base.width, base.height) * size / 100);
    for (let y = Math.max(0, Math.floor(cy - radius)); y < Math.min(base.height, Math.ceil(cy + radius)); y++)
      for (let x = Math.max(0, Math.floor(cx - radius)); x < Math.min(base.width, Math.ceil(cx + radius)); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2) alpha[y * base.width + x] = brush === "remove" ? 0 : 255;
    onMask({ ...base, alpha });
  }
  return <div className="studio-mask-editor">
    <div className="studio-actions"><button className="plain-button" aria-pressed={compare} onClick={() => setCompare(!compare)}>{compare ? "Show result" : "Compare original"}</button>
      <label className="field-label">Brush<select value={brush} onChange={e => setBrush(e.target.value as typeof brush)}><option value="remove">Remove background</option><option value="restore">Restore subject</option></select></label>
      <label className="field-label">Brush size<input type="range" min="1" max="20" value={size} onChange={e => setSize(Number(e.target.value))}/></label></div>
    <p>Paint on the result to remove or restore areas. With the canvas focused, use arrow keys to move the brush and Space to paint.</p>
    <div className="studio-brush-surface"><canvas ref={canvas} tabIndex={0} aria-label="Photo background correction. Arrow keys move the brush; Space paints." role="img"
      onPointerDown={e => { if (!compare) paint(e, true); }} onPointerMove={e => { if (stroke.current) paint(e, false); }}
      onPointerUp={finish} onPointerCancel={finish}
      onKeyDown={e => {
        if (compare) return;
        const delta = e.shiftKey ? .05 : .01;
        const directions: Record<string, [number, number]> = { ArrowLeft: [-delta, 0], ArrowRight: [delta, 0], ArrowUp: [0, -delta], ArrowDown: [0, delta] };
        const d = directions[e.key];
        if (d) { e.preventDefault(); setCursor(c => ({ x: Math.max(0, Math.min(1, c.x + d[0])), y: Math.max(0, Math.min(1, c.y + d[1])) })); }
        else if (e.key === " ") { e.preventDefault(); keyboardPaint(); }
      }}/>
      {!compare && <span className="studio-brush-cursor" style={{ left: cursor.x * 100 + "%", top: cursor.y * 100 + "%" }} aria-hidden="true"/>}
    </div>
  </div>;
}
const colors = [["White", "#ffffff"], ["Light blue", "#add8e6"], ["Blue", "#2874bc"], ["Light gray", "#e5e7eb"]] as const;
export default function BackgroundStudio() {
  const queue = useStudioPhotos(), { photos } = queue;
  const [selected, setSelected] = useState<number | null>(null), [masks, setMasks] = useState<Record<number, Mask>>({});
  const [status, setStatus] = useState<Record<number, string>>({}), [working, setWorking] = useState(false);
  const [color, setColor] = useState("#ffffff"), [tolerance, setTolerance] = useState(45);
  const [width, setWidth] = useState("350"), [height, setHeight] = useState("450"), [quality, setQuality] = useState(92);
  const [format, setFormat] = useState<"jpeg" | "png" | "webp">("jpeg"), [limit, setLimit] = useState("");
  const [printWidth, setPrintWidth] = useState("35");
  const current = photos.find(p => p.id === selected) ?? photos[0];
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  const disabled = queue.busy || working;
  function setMask(id: number, mask: Mask) {
    setMasks(m => ({ ...m, [id]: mask }));
    setStatus(s => ({ ...s, [id]: mask.alpha.some(a => a > 0) ? "Ready" : "Review mask — restore subject with brush" }));
  }
  async function process(all: boolean) {
    const targets = all ? photos : current ? [current] : [];
    setWorking(true); queue.setMessage(""); const token = generation.current;
    try {
      for (const p of targets) {
        await new Promise<void>(r => setTimeout(r, 0)); if (token !== generation.current) return;
        setStatus(s => ({ ...s, [p.id]: "Processing" }));
        try { setMask(p.id, removeBackdrop(p.source, tolerance)); }
        catch { setStatus(s => ({ ...s, [p.id]: "Failed — use manual brush" })); }
      }
    } finally { if (token === generation.current) setWorking(false); }
  }
  async function output(p: StudioPhoto) {
    if (!masks[p.id]) throw new Error("Process this photo first.");
    const w = Number(width), h = Number(height);
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 16 || h < 16 || w > 5000 || h > 5000) throw new Error("Enter dimensions from 16 to 5,000 pixels.");
    if (limit && format !== "jpeg") throw new Error("File-size limits are available for JPEG.");
    const composed = compositePhoto(p.source, masks[p.id], color);
    let cropped: HTMLCanvasElement | undefined;
    try {
      cropped = cropPhoto(composed, w, h, p.crop);
      return format === "jpeg" ? await jpegWithin(cropped, quality / 100, limit) : await canvasBlob(cropped, "image/" + format, quality / 100);
    } finally { composed.width = composed.height = 0; if (cropped) cropped.width = cropped.height = 0; }
  }
  async function download(all: boolean) {
    const targets = all ? photos : current ? [current] : [];
    if (!targets.length) return;
    setWorking(true); queue.setMessage("Preparing downloads…"); const token = generation.current;
    try {
      const entries: { name: string; blob: Blob }[] = [];
      for (const p of targets) {
        if (token !== generation.current) return;
        const blob = await output(p); entries.push({ name: "photo-" + p.id + "." + (format === "jpeg" ? "jpg" : format), blob });
      }
      if (token !== generation.current) return;
      const blob = all ? await zipPhotos(entries) : entries[0].blob;
      if (token !== generation.current) return;
      downloadBlob(blob, all ? "background-photos.zip" : entries[0].name);
      queue.setMessage("Download ready.");
    } catch (e) { queue.setMessage(e instanceof Error ? e.message : "Export failed."); }
    finally { if (token === generation.current) setWorking(false); }
  }
  return <ToolFrame className="studio-tool"><ToolTitle>Bulk Photo Background Studio</ToolTitle>
    <WorkspaceLinks group="photo" current="Bulk Photo Background Studio"/>
    <p>Process photos on your device. Automatic removal works best with a plain backdrop. Review edges and correct them with the brush.</p>
    <div className="studio-section"><h3>1. Add customer photos</h3><PhotoUpload busy={disabled} onFiles={queue.add}/>
      {photos.length > 0 && <div className="studio-photo-list">{photos.map(p => <div key={p.id} className="studio-photo-item">
        <button className="studio-select-photo" aria-pressed={current?.id === p.id} onClick={() => setSelected(p.id)}><PhotoPreview photo={{ ...p, crop: { zoom: 1, x: 0, y: 0, turns: 0 } }}/><span>{p.name}</span></button>
        <small>{status[p.id] ?? "Not processed"}</small><button className="plain-button" disabled={disabled} onClick={() => { queue.remove(p.id); setMasks(m => { const n = { ...m }; delete n[p.id]; return n; }); }}>Remove</button>
      </div>)}</div>}
      {!photos.length && <p className="studio-empty">No photos added.</p>}
    </div>
    <div className="studio-section"><h3>2. Remove and replace background</h3>
      <div className="studio-fields"><label className="field-label">Background color<select value={colors.some(c => c[1] === color) ? color : "custom"} onChange={e => setColor(e.target.value === "custom" ? "#c0c0c0" : e.target.value)}>
        {colors.map(([name, hex]) => <option key={hex} value={hex}>{name}</option>)}<option value="custom">Custom color</option></select></label>
        <label className="field-label">Custom color<input type="color" value={color} onChange={e => setColor(e.target.value)}/></label>
        <label className="field-label">Removal tolerance <span className="mono">{tolerance}</span><input type="range" min="10" max="120" value={tolerance} onChange={e => setTolerance(Number(e.target.value))}/></label></div>
      <div className="studio-actions"><button className="primary-action" disabled={disabled || !current} onClick={() => process(false)}>Process selected</button>
        <button className="plain-button" disabled={disabled || !photos.length} onClick={() => process(true)}>Process all</button></div>
      {current && <><MaskEditor key={current.id} photo={current} mask={masks[current.id]} color={color} onMask={m => setMask(current.id, m)}/>
        <h4>Output crop</h4><CropControls photo={current} onChange={crop => queue.update(current.id, crop)}/></>}
    </div>
    <div className="studio-section"><h3>3. Export</h3><div className="studio-fields">
      <label className="field-label">Width (px)<input type="number" min="16" max="5000" value={width} onChange={e => setWidth(e.target.value)}/></label>
      <label className="field-label">Height (px)<input type="number" min="16" max="5000" value={height} onChange={e => setHeight(e.target.value)}/></label>
      <label className="field-label">Format<select value={format} onChange={e => { setFormat(e.target.value as typeof format); setLimit(""); }}><option value="jpeg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option></select></label>
      <label className="field-label">Quality <span className="mono">{quality}%</span><input type="range" min="10" max="100" value={quality} disabled={format === "png"} onChange={e => setQuality(Number(e.target.value))}/></label>
      {format === "jpeg" && <label className="field-label">Maximum KB (optional)<input type="number" min="1" value={limit} onChange={e => setLimit(e.target.value)}/></label>}</div>
      {current && masks[current.id] && Number(width) >= 16 && Number(height) >= 16 && <OutputPreview photo={current} mask={masks[current.id]} color={color} width={Number(width)} height={Number(height)}/>}
      <div className="studio-actions"><button className="primary-action" disabled={disabled || !current || !masks[current.id]} onClick={() => download(false)}>Download selected</button>
        <button className="plain-button" disabled={disabled || !photos.length || photos.some(p => !masks[p.id])} onClick={() => download(true)}>Download all ZIP</button>
        <button className="plain-button" disabled={disabled} onClick={() => { queue.clear(); setMasks({}); setStatus({}); setSelected(null); }}>Clear workspace</button></div>
      {current && masks[current.id] && <><label className="field-label">Print width (mm)<input type="number" min="5" max="1000" value={printWidth} onChange={e => setPrintWidth(e.target.value)}/></label>
        <PrintStudioButton settings={{ scale: "Actual size" }} getInputs={async () => {
          const mm = Number(printWidth); if (!Number.isFinite(mm) || mm < 5 || mm > 1000) throw new Error("Enter a valid print width.");
          const blob = await output(current); return [{ name: "prepared-photo." + (format === "jpeg" ? "jpg" : format), blob, widthMm: mm }];
        }}>Print prepared photo</PrintStudioButton></>}
    </div>
    {(disabled || queue.message) && <p role="status">{disabled ? "Processing locally…" : queue.message}</p>}
  </ToolFrame>;
}
function OutputPreview({ photo, mask, color, width, height }: { photo: StudioPhoto; mask: Mask; color: string; width: number; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!Number.isFinite(width + height) || width / height > 10 || height / width > 10) return;
    const target = ref.current; if (!target) return;
    const source = compositePhoto(photo.source, mask, color);
    const scale = Math.min(1, 320 / Math.max(width, height));
    const result = cropPhoto(source, Math.round(width * scale), Math.round(height * scale), photo.crop);
    target.width = result.width; target.height = result.height; target.getContext("2d")?.drawImage(result, 0, 0);
    source.width = source.height = result.width = result.height = 0;
  }, [photo, mask, color, width, height]);
  return <canvas ref={ref} className="studio-output-preview" role="img" aria-label="Export crop preview"/>;
}
