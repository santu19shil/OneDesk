"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useWorkstation } from "./workstation-navigation";
import { pdfAssetOptions } from "@/lib/pdf-runtime";
import { validateLocalFile } from "@/lib/file-validation";

type Intake = { file: File | null; queue: (file: File) => void; clear: () => void };
const IntakeContext = createContext<Intake | null>(null);
export function IntakeProvider({ children }: { children: React.ReactNode }) {
  const [file, setFile] = useState<File | null>(null);
  const clear = useCallback(() => setFile(null), []);
  return <IntakeContext.Provider value={{ file, queue: setFile, clear }}>{children}</IntakeContext.Provider>;
}
export function useIntake() {
  const context = useContext(IntakeContext);
  if (!context) throw new Error("IntakeProvider is required.");
  return context;
}

type Inspection = { file: File; format: string; width: number; height: number; pdf: boolean; pages?: number };
async function inspect(file: File): Promise<Inspection> {
  const pdf = /\.pdf$/i.test(file.name);
  const image = /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!pdf && !image) throw new Error("Choose a PDF, JPG, PNG or WebP file.");
  validateLocalFile(file, pdf ? "pdf" : "photo");
  if (pdf) {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    const task = pdfjs.getDocument({ ...pdfAssetOptions, data: new Uint8Array(await file.arrayBuffer()) });
    try {
      const doc = await task.promise;
      const page = await doc.getPage(1);
      const viewport = page.getViewport({ scale: 4 / 3 });
      return { file, format: "PDF", width: Math.round(viewport.width), height: Math.round(viewport.height), pdf, pages: doc.numPages };
    } finally { await task.destroy(); }
  }
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width * bitmap.height > 32_000_000 || Math.max(bitmap.width, bitmap.height) > 8192) throw new Error("Image dimensions exceed 8192 pixels or 32 megapixels.");
    return { file, format: /\.png$/i.test(file.name) ? "PNG" : /\.webp$/i.test(file.name) ? "WEBP" : "JPG", width: bitmap.width, height: bitmap.height, pdf };
  }
  finally { bitmap.close(); }
}

export function FileIntake({ compact = false }: { compact?: boolean }) {
  const { queue } = useIntake();
  const { openTool } = useWorkstation();
  const sequence = useRef(0);
  const [result, setResult] = useState<Inspection | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  async function inspectFiles(files: FileList) {
    const id = ++sequence.current;
    setResult(null); setError(""); setBusy(false);
    if (files.length !== 1) { setError("Choose one file to inspect."); return; }
    setBusy(true);
    try {
      const info = await inspect(files[0]);
      if (id === sequence.current) {
        if (compact) {
          queue(info.file);
          openTool(info.pdf ? "/pdf-tools?tool=merge" : "/photo-signature?tool=passport");
        } else setResult(info);
      }
    }
    catch (e) {
      if (id === sequence.current) setError(e instanceof Error && e.name === "PasswordException" ?
        "This PDF is password-protected. Choose an unlocked copy." : e instanceof Error ? e.message : "Unable to read this file.");
    } finally { if (id === sequence.current) setBusy(false); }
  }
  function launch(href: string) { if (result) { queue(result.file); openTool(href); } }
  async function sample(kind: "photo" | "pdf") {
    try {
      let file: File;
      if (kind === "pdf") {
        const { PDFDocument } = await import("pdf-lib");
        const doc = await PDFDocument.create(); doc.addPage();
        file = new File([new Uint8Array(await doc.save())], "sample.pdf", { type: "application/pdf" });
      } else {
        const canvas = document.createElement("canvas"); canvas.width = 350; canvas.height = 450;
        const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas unavailable.");
        ctx.fillStyle = "#e2e8f0"; ctx.fillRect(0, 0, 350, 450);
        ctx.fillStyle = "#475569"; ctx.font = "24px sans-serif"; ctx.fillText("Sample photo", 85, 225);
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Image unavailable.")), "image/png"));
        file = new File([blob], "sample.png", { type: "image/png" });
      }
      const data = new DataTransfer(); data.items.add(file); await inspectFiles(data.files);
    } catch { setError("Could not create the sample file."); }
  }
  if (compact) return <section className="quick-drop" aria-label="Quick File Drop"
    data-dragging={dragging}
    onDragOver={e => { e.preventDefault(); setDragging(true); }}
    onDragLeave={() => setDragging(false)}
    onDrop={e => { e.preventDefault(); setDragging(false); void inspectFiles(e.dataTransfer.files); }}>
    <strong>Quick File Drop</strong><span className="drop-hint">Drop PDF or image</span>
    <label className="drop-select">Select file<input type="file"
      accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
      onChange={e => { if (e.target.files?.length) void inspectFiles(e.target.files); e.target.value = ""; }}/></label>
    <button onClick={() => void sample("photo")}>Sample photo</button>
    <button onClick={() => void sample("pdf")}>Sample PDF</button>
    {busy && <span role="status">Opening file…</span>}
    {error && <span className="error-text" role="alert">{error}</span>}
  </section>;
  return <section className="intake-panel" aria-labelledby="intake-title">
    <h2 id="intake-title">Smart Quick File Intake</h2>
    <div className="intake-drop" data-dragging={dragging}
      onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); void inspectFiles(e.dataTransfer.files); }}>
      <p>Drop a PDF, JPG, PNG or WebP</p>
      <label className="intake-select">Select file
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
          onChange={e => { if (e.target.files?.length) void inspectFiles(e.target.files); e.target.value = ""; }}/></label>
      <small>Inspected on your device</small>
      <div className="sample-actions"><button onClick={() => void sample("photo")}>Try sample photo</button><button onClick={() => void sample("pdf")}>Try sample PDF</button></div>
    </div>
    {busy && <p role="status">Inspecting file…</p>}
    {error && <p role="alert" className="error-text">{error}</p>}
    {result && <div className="file-readout">
      <dl><div><dt>Filename</dt><dd>{result.file.name}</dd></div>
        <div><dt>MIME type</dt><dd>{result.file.type || "Unknown"}</dd></div>
        <div><dt>{result.pdf ? "Pages" : "Resolution"}</dt><dd>{result.pdf ? result.pages : result.width + " × " + result.height + " px"}</dd></div>
        <div><dt>File size</dt><dd>{(result.file.size / 1024).toFixed(2)} KB / {(result.file.size / 1048576).toFixed(4)} MB</dd></div>
        <div><dt>Format</dt><dd>{result.format}</dd></div></dl>
      <div className="intake-actions">{result.pdf ?
        <><button className="plain-button" onClick={() => launch("/pdf-tools?tool=compress&target=200")}>Compress PDF &lt; 200 KB</button>
        <button className="plain-button" onClick={() => launch("/pdf-tools?tool=split")}>Split / Extract Pages</button>
        <button className="plain-button" onClick={() => launch("/pdf-tools?tool=merge")}>Merge with Another PDF</button></> : <>
        <button className="plain-button" onClick={() => launch("/photo-signature?tool=passport&target=50")}>Compress 20–50 KB (UPSC/SSC)</button>
        <button className="plain-button" onClick={() => launch("/photo-signature?tool=passport&stamp=1")}>Add Name &amp; Date Stamp</button>
        <button className="plain-button" onClick={() => launch("/photo-signature?tool=signature&target=20")}>Signature 10–20 KB</button></>}</div>
      <small>Size presets set a maximum. Check the minimum size in your notice.</small>
    </div>}
  </section>;
}
