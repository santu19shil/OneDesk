"use client";

import { ToolFrame, ToolTitle, useWorkspaceParams } from "@/components/workspace-frame";


import { Suspense, useEffect, useState } from "react";
import { downloadBlob } from "@/lib/download";
import { useIntake } from "@/components/intake";
import { SizeTarget } from "@/components/size-target";
import { compressImage, formatBytes, targetBytes, type SizeUnit } from "@/lib/file-size";
import { notify, recordProcessed } from "@/lib/feedback";
import { useUniversalPrint } from "@/components/universal-print";
import { WorkspaceLinks } from "@/components/workspace-links";
import { validateLocalFile } from "@/lib/file-validation";
import { validIntegerDraft } from "@/lib/number-draft";

const modes = [
  ["passport", "Passport photo"], ["signature", "Signature resizer"],
  ["resizer", "Image resizer"], ["converter", "Format converter"], ["crop", "Crop image"], ["compress", "Compress to Exact Size"],
] as const;
type Mode = (typeof modes)[number][0];
const dimensions: Record<Mode, [number, number]> = {
  passport: [350, 450], signature: [140, 60], resizer: [800, 800], converter: [0, 0], crop: [300, 300], compress: [0, 0],
};
const applicationPresets = [
  { label: "Passport · 35 × 45 mm", width: 413, height: 531, mm: 35, mode: "passport", target: "" },
  { label: "Visa · 2 × 2 inch", width: 600, height: 600, mm: 50.8, mode: "passport", target: "" },
  { label: "Government exam photo · 20–50 KB", width: 350, height: 450, mm: 35, mode: "passport", target: "50" },
  { label: "Scholarship / application photo", width: 350, height: 450, mm: 35, mode: "passport", target: "" },
  { label: "Signature · 10–20 KB", width: 140, height: 60, mm: 35, mode: "signature", target: "20" },
] as const;

export default function PhotoSignaturePage() {
  return <Suspense fallback={<p role="status">Loading photo tools…</p>}><PhotoSignatureWorkspace/></Suspense>;
}

function PhotoSignatureWorkspace() {
  const openPrint = useUniversalPrint();
  const workspaceParams = useWorkspaceParams();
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
  const [target, setTarget] = useState("50");
  const [unit, setUnit] = useState<SizeUnit>("KB");
  const [stamp, setStamp] = useState(false);
  const [candidate, setCandidate] = useState("");
  const [photoDate, setPhotoDate] = useState("");
  const [progress, setProgress] = useState(0);
  const [limitEnabled, setLimitEnabled] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [printWidth, setPrintWidth] = useState("35");
  const sizeLimited = mode === "compress" || (limitEnabled && (mode === "passport" || mode === "signature"));
  /* eslint-disable react-hooks/set-state-in-effect -- Adopt files queued by the intake provider. */
  useEffect(() => {
    if (incomingFile) {
      try { validateLocalFile(incomingFile, "photo"); }
      catch (error) { setMessage(error instanceof Error ? error.message : "Invalid image."); clear(); return; }
      // Adopt the local file supplied by the portal.
      setFile(incomingFile);
      clear();
    }
  }, [incomingFile, clear]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    const params = new URLSearchParams(workspaceParams?.toString() ?? window.location.search);
    const next = modes.find(([id]) => id === params.get("tool"))?.[0] ?? "passport";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(next);
    setWidth(String(dimensions[next][0]));
    setHeight(String(dimensions[next][1]));
    setTarget(params.get("target") || "50");
    setUnit("KB"); setLimitEnabled(params.has("target"));
    setContrast(next === "signature" && params.has("target"));
    setStamp(params.get("stamp") === "1");
    setMessage("");
  }, [workspaceParams]);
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
      setTarget(next === "photo" ? "50" : "20"); setUnit("KB"); setLimitEnabled(true);
      setFormat("jpeg"); setContrast(next === "signature");
    }
  }
  function chooseFile(next: File | undefined) {
    setMessage(""); setFile(null);
    if (!next) return;
    try { validateLocalFile(next, "photo"); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Invalid image."); return; }
    setFile(next);
  }
  async function processImage(print = false) {
    if (!file || busy) return;
    setBusy(true); setMessage("");
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve(); image.onerror = () => reject(new Error("The image could not be read.")); image.src = url;
      });
      if (image.width * image.height > 32000000 || Math.max(image.width, image.height) > 8192)
        throw new Error("Image dimensions exceed 8192 pixels or 32 megapixels.");
      const originalSize = mode === "converter" || mode === "compress";
      const w = originalSize ? image.width : Number(width);
      const h = originalSize ? image.height : Number(height);
      if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w > 8192 || h > 8192 || w * h > 32000000) {
        throw new Error("Enter valid dimensions up to 8192 pixels and 32 megapixels.");
      }
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Image processing is unavailable.");
      if (format === "jpeg" || (sizeLimited && format !== "webp")) { ctx.fillStyle = "white"; ctx.fillRect(0, 0, w, h); }
      if (mode === "resizer" || mode === "converter" || mode === "compress") {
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
      if (stamp && mode === "passport") {
        if (!candidate.trim() || !photoDate) throw new Error("Enter the candidate name and date of photo.");
        const strip = Math.min(h, Math.max(28, Math.round(h * .14)));
        ctx.fillStyle = "white"; ctx.fillRect(0, h - strip, w, strip);
        ctx.fillStyle = "black"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const line = "Name: " + candidate.trim() + "  |  DOP: " + photoDate;
        let font = Math.max(8, Math.floor(strip * .5));
        ctx.font = font + "px sans-serif";
        while (ctx.measureText(line).width > w - 8 && font > 4) { font--; ctx.font = font + "px sans-serif"; }
        if (ctx.measureText(line).width > w - 4) throw new Error("Candidate name is too long for this image.");
        ctx.fillText(line, w / 2, h - strip / 2);
      }
      if (contrast && mode === "signature") {
        const pixels = ctx.getImageData(0, 0, w, h);
        for (let i = 0; i < pixels.data.length; i += 4) {
          const value = .2126 * pixels.data[i] + .7152 * pixels.data[i + 1] + .0722 * pixels.data[i + 2] < 160 ? 0 : 255;
          pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
        }
        ctx.putImageData(pixels, 0, 0);
      }
      let blob: Blob | null;
      const compress = sizeLimited;
      if (compress) {
        setProgress(0);
        const limit = targetBytes(target, unit);
        const presetMinimum = unit === "KB" && mode === "passport" && target === "50" ? 20 * 1024 :
          unit === "KB" && mode === "signature" && target === "20" ? 10 * 1024 : undefined;
        blob = await compressImage(canvas, "image/" + (format === "webp" ? "webp" : "jpeg"), limit, setProgress,
          presetMinimum ? { minBytes: presetMinimum, preserveDimensions: true } : undefined);
        if (blob.size > limit) throw new Error("Unable to meet the target.");
      } else {
        if (format !== "png" && !validIntegerDraft(quality, 1, 100)) throw new Error("Enter a quality from 1 to 100.");
        blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/" + format, Number(quality) / 100));
      }
      if (!blob) throw new Error("Image export failed.");
      if (!compress && blob.type !== "image/" + format) throw new Error("This output format is unavailable in your browser.");
      const extension = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
      if (print) {
        const mm = Number(printWidth);
        if (!Number.isFinite(mm) || mm < 5 || mm > 1000) throw new Error("Enter a print width from 5 to 1,000 mm.");
        openPrint([{ name: mode + "." + extension, blob, widthMm: mm }], { scale: "Actual size" });
      } else downloadBlob(blob, mode + "." + extension);
      recordProcessed(file.size);
      if (compress) notify("Image compressed: " + formatBytes(blob.size) + ".");
      setMessage(compress ? "Original: " + formatBytes(file.size) + " → Output: " + formatBytes(blob.size) + " (Target: " + target + " " + unit + ")" : "Image ready for download.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Image processing failed."); }
    finally { URL.revokeObjectURL(url); setBusy(false); }
  }
  return <ToolFrame>
    <ToolTitle>Photo &amp; Signature</ToolTitle><p>Prepare images for applications and documents.</p>
    <WorkspaceLinks group="photo" current="Photo & Signature"/>
    <div className="tool-workbench">
      <nav className="operation-nav" aria-label="Image tools">
        {modes.map(([id, label]) => <button key={id} aria-pressed={mode === id} disabled={busy} onClick={() => changeMode(id)}>{label}</button>)}
      </nav>
      <section className="work-panel">
        <h2>{modes.find(([id]) => id === mode)?.[1]}</h2>
        <label className="field-label">Application starting preset<select defaultValue="" onChange={e => {
          const p = applicationPresets[Number(e.target.value)]; if (!p) return;
          setMode(p.mode); setWidth(String(p.width)); setHeight(String(p.height)); setPrintWidth(String(p.mm));
          setFormat("jpeg"); setTarget(p.target || "50"); setUnit("KB"); setLimitEnabled(!!p.target);
          setContrast(p.mode === "signature"); setStamp(false); setPreset("custom");
        }}><option value="">Choose a starting preset</option>{applicationPresets.map((p, i) => <option key={p.label} value={i}>{p.label}</option>)}</select></label>
        <p>Check the current application notice for dimensions and size limits. These starting presets are editable.</p>
        {(mode === "passport" || mode === "signature") && <label className="field-label">Starting preset
          <select value={preset} onChange={e => applyPreset(e.target.value)}>
            <option value="default">Current dimensions</option>
            <option value="photo">Photo · 350 × 450 px</option>
            <option value="signature">Signature · 140 × 60 px</option>
            <option value="custom">Custom dimensions</option>
          </select>
        </label>}
        <label className="field-label" htmlFor="image-file">Choose an image</label>
        <input key={mode} id="image-file" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => chooseFile(e.target.files?.[0])}/>
        {file && <p className="selected-file">Selected file: {file.name}</p>}
        {mode !== "converter" && mode !== "compress" && <div className="field-row">
          <label className="field-label">Width (px)<input type="number" min="1" max="8192" value={width} onChange={e => { setWidth(e.target.value); setPreset("custom"); }}/></label>
          <label className="field-label">Height (px)<input type="number" min="1" max="8192" value={height} onChange={e => { setHeight(e.target.value); setPreset("custom"); }}/></label>
        </div>}
        {mode === "passport" && <div className="field-label"><label className="check-label"><input type="checkbox" checked={stamp} onChange={e => setStamp(e.target.checked)}/> Stamp candidate name and date</label>
          {stamp && <><label className="field-label">Candidate name<input value={candidate} maxLength={100} onChange={e => setCandidate(e.target.value)}/></label>
          <label className="field-label">Date of photo<input type="date" value={photoDate} onChange={e => setPhotoDate(e.target.value)}/></label></>}</div>}
        {mode === "signature" && <label className="check-label"><input type="checkbox" checked={contrast} onChange={e => setContrast(e.target.checked)}/> High-contrast grayscale</label>}
        <label className="field-label">Output format<select value={sizeLimited && format === "png" ? "jpeg" : format} onChange={e => setFormat(e.target.value)}>
          <option value="jpeg">JPEG</option>{!sizeLimited && <option value="png">PNG</option>}<option value="webp">WebP</option>
        </select></label>
        {(mode === "passport" || mode === "signature") && <label className="check-label"><input type="checkbox" checked={limitEnabled} onChange={e => setLimitEnabled(e.target.checked)}/> Limit output size</label>}
        {sizeLimited && <SizeTarget value={target} unit={unit} onValue={setTarget} onUnit={setUnit}/>}
        {mode !== "compress" && format !== "png" && <label className="field-label">Quality (%)<input type="number" min="1" max="100" value={quality}
          onChange={e => setQuality(e.target.value)}/></label>}
        {(mode === "passport" || mode === "signature") && <p>Starting presets are editable. Check the current application notice for required dimensions and file size.</p>}
        <button className="primary-action" disabled={!file || busy} onClick={() => processImage()}>{busy ? "Processing..." : "Download image"}</button>
        <label className="field-label">Print width (mm, height follows image aspect ratio)<input type="number" min="5" max="1000" value={printWidth} onChange={e => setPrintWidth(e.target.value)}/></label>
        <button className="plain-button" disabled={!file || busy} onClick={() => processImage(true)}>Print prepared image</button>
        {busy && (mode === "compress" || limitEnabled) && <progress value={progress} max="100" aria-label="Compression progress"/>}
        {message && <p role="status" className="metrics">{message}</p>}
      </section>
    </div>
  </ToolFrame>;
}
