"use client";

import { useEffect, useState } from "react";
import { downloadBlob } from "@/lib/download";
import { useIntake } from "@/components/intake";

const modes = [
  ["passport", "Passport photo"], ["signature", "Signature resizer"],
  ["resizer", "Image resizer"], ["converter", "Format converter"], ["crop", "Crop image"],
] as const;
type Mode = (typeof modes)[number][0];
const dimensions: Record<Mode, [number, number]> = {
  passport: [350, 450], signature: [300, 100], resizer: [800, 800], converter: [0, 0], crop: [300, 300],
};

export default function PhotoSignaturePage() {
  const { file: incomingFile, clear } = useIntake();
  const [mode, setMode] = useState<Mode>("passport");
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState("350");
  const [height, setHeight] = useState("450");
  const [format, setFormat] = useState("jpeg");
  const [quality, setQuality] = useState("90");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [preset, setPreset] = useState("default");
  useEffect(() => {
    if (incomingFile && /\.(jpe?g|png)$/i.test(incomingFile.name)) {
      // Adopt the local file supplied by the portal.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFile(incomingFile);
      clear();
    }
  }, [incomingFile, clear]);
  useEffect(() => {
    const found = modes.find(([id]) => id === new URLSearchParams(window.location.search).get("tool"));
    if (found) {
      // Restore the requested mode after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode(found[0]);
      setWidth(String(dimensions[found[0]][0]));
      setHeight(String(dimensions[found[0]][1]));
    }
  }, []);
  function changeMode(next: Mode) {
    setMode(next); setFile(null); setMessage("");
    setPreset("default");
    setWidth(String(dimensions[next][0])); setHeight(String(dimensions[next][1]));
  }
  function applyPreset(next: string) {
    setPreset(next);
    if (next === "photo" || next === "signature") {
      setMode(next === "photo" ? "passport" : "signature");
      const size = dimensions[next === "photo" ? "passport" : "signature"];
      setWidth(String(size[0])); setHeight(String(size[1]));
    }
  }
  function chooseFile(next: File | undefined) {
    setMessage(""); setFile(null);
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > 10 * 1024 * 1024) {
      setMessage("Choose a JPEG, PNG or WebP image up to 10 MB."); return;
    }
    setFile(next);
  }
  async function processImage() {
    if (!file || busy) return;
    setBusy(true); setMessage("");
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve(); image.onerror = () => reject(new Error("The image could not be read.")); image.src = url;
      });
      const originalSize = mode === "converter";
      const w = originalSize ? image.width : Number(width);
      const h = originalSize ? image.height : Number(height);
      if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w > 8192 || h > 8192 || w * h > 32000000) {
        throw new Error("Enter valid dimensions up to 8192 pixels and 32 megapixels.");
      }
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Image processing is unavailable.");
      if (format === "jpeg") { ctx.fillStyle = "white"; ctx.fillRect(0, 0, w, h); }
      if (mode === "resizer" || mode === "converter") {
        ctx.drawImage(image, 0, 0, w, h);
      } else if (mode === "signature") {
        const scale = Math.min(w / image.width, h / image.height);
        const dw = image.width * scale, dh = image.height * scale;
        if (format === "jpeg") { ctx.fillStyle = "white"; ctx.fillRect(0, 0, w, h); }
        ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        // Center crop to the requested aspect ratio.
        const scale = Math.max(w / image.width, h / image.height);
        const sw = w / scale, sh = h / scale;
        ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, 0, 0, w, h);
      }
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/" + format, Number(quality) / 100));
      if (!blob) throw new Error("Image export failed.");
      const extension = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
      downloadBlob(blob, mode + "." + extension); setMessage("Image ready for download.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Image processing failed."); }
    finally { URL.revokeObjectURL(url); setBusy(false); }
  }
  return <main>
    <h1>Photo &amp; Signature</h1><p>Prepare images for applications and documents.</p>
    <div className="tool-workbench">
      <nav className="operation-nav" aria-label="Image tools">
        {modes.map(([id, label]) => <button key={id} aria-pressed={mode === id} disabled={busy} onClick={() => changeMode(id)}>{label}</button>)}
      </nav>
      <section className="work-panel">
        <h2>{modes.find(([id]) => id === mode)?.[1]}</h2>
        {(mode === "passport" || mode === "signature") && <label className="field-label">Starting preset
          <select value={preset} onChange={e => applyPreset(e.target.value)}>
            <option value="default">Current dimensions</option>
            <option value="photo">Photo · 350 × 450 px</option>
            <option value="signature">Signature · 300 × 100 px</option>
            <option value="custom">Custom dimensions</option>
          </select>
        </label>}
        <label className="field-label" htmlFor="image-file">Choose an image</label>
        <input key={mode} id="image-file" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => chooseFile(e.target.files?.[0])}/>
        {file && <p className="selected-file">Selected file: {file.name}</p>}
        {mode !== "converter" && <div className="field-row">
          <label className="field-label">Width (px)<input type="number" min="1" max="8192" value={width} onChange={e => { setWidth(e.target.value); setPreset("custom"); }}/></label>
          <label className="field-label">Height (px)<input type="number" min="1" max="8192" value={height} onChange={e => { setHeight(e.target.value); setPreset("custom"); }}/></label>
        </div>}
        <label className="field-label">Output format<select value={format} onChange={e => setFormat(e.target.value)}>
          <option value="jpeg">JPEG</option><option value="png">PNG</option><option value="webp">WebP</option>
        </select></label>
        {format !== "png" && <label className="field-label">Quality (%)<input type="number" min="1" max="100" value={quality}
          onChange={e => setQuality(String(Math.min(100, Math.max(1, Number(e.target.value)))))}/></label>}
        {(mode === "passport" || mode === "signature") && <p>Starting presets are editable. Check the current application notice for required dimensions and file size.</p>}
        <button className="primary-action" disabled={!file || busy} onClick={processImage}>{busy ? "Processing..." : "Download image"}</button>
        {message && <p role="status">{message}</p>}
      </section>
    </div>
  </main>;
}
