"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { formatBytes } from "@/lib/file-size";
import { useWorkstation } from "./workstation-navigation";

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

type Inspection = { file: File; format: string; width: number; height: number; pdf: boolean };
async function inspect(file: File): Promise<Inspection> {
  const pdf = /\.pdf$/i.test(file.name);
  const image = /\.(jpe?g|png)$/i.test(file.name);
  if (!pdf && !image) throw new Error("Choose a PDF, JPG or PNG file.");
  if (!file.size) throw new Error("This file is empty.");
  if (image && file.size > 10 * 1024 * 1024) throw new Error("Images must be 10 MB or smaller.");
  if (pdf) {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    try {
      const doc = await task.promise;
      const page = await doc.getPage(1);
      const viewport = page.getViewport({ scale: 4 / 3 });
      return { file, format: "PDF", width: Math.round(viewport.width), height: Math.round(viewport.height), pdf };
    } finally { await task.destroy(); }
  }
  const bitmap = await createImageBitmap(file);
  try { return { file, format: /\.png$/i.test(file.name) ? "PNG" : "JPG", width: bitmap.width, height: bitmap.height, pdf }; }
  finally { bitmap.close(); }
}

export function FileIntake() {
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
    try { const info = await inspect(files[0]); if (id === sequence.current) setResult(info); }
    catch (e) {
      if (id === sequence.current) setError(e instanceof Error && e.name === "PasswordException" ?
        "This PDF is password-protected. Choose an unlocked copy." : e instanceof Error ? e.message : "Unable to read this file.");
    } finally { if (id === sequence.current) setBusy(false); }
  }
  function launch(href: string) { if (result) { queue(result.file); openTool(href); } }
  return <section className="intake-panel" aria-labelledby="intake-title">
    <h2 id="intake-title">Smart Quick File Intake</h2>
    <div className="intake-drop" data-dragging={dragging}
      onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); void inspectFiles(e.dataTransfer.files); }}>
      <p>Drop a PDF, JPG or PNG</p>
      <label className="intake-select">Select file
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={e => { if (e.target.files?.length) void inspectFiles(e.target.files); e.target.value = ""; }}/></label>
      <small>Inspected on your device</small>
    </div>
    {busy && <p role="status">Inspecting file…</p>}
    {error && <p role="alert" className="error-text">{error}</p>}
    {result && <div className="file-readout">
      <dl><div><dt>Filename</dt><dd>{result.file.name}</dd></div>
        <div><dt>{result.pdf ? "First page" : "Resolution"}</dt><dd>{result.width} × {result.height} px</dd></div>
        <div><dt>File size</dt><dd>{formatBytes(result.file.size)}</dd></div>
        <div><dt>Format</dt><dd>{result.format}</dd></div></dl>
      <div className="intake-actions">{result.pdf ?
        <button className="plain-button" onClick={() => launch("/pdf-tools?tool=compress&target=200")}>Compress PDF &lt; 200 KB</button> : <>
        <button className="plain-button" onClick={() => launch("/photo-signature?tool=passport&target=50")}>Compress 20–50 KB (UPSC/SSC)</button>
        <button className="plain-button" onClick={() => launch("/photo-signature?tool=passport&stamp=1")}>Add Name &amp; Date Stamp</button>
        <button className="plain-button" onClick={() => launch("/photo-signature?tool=signature&target=20")}>Signature 10–20 KB</button></>}</div>
      <small>Size presets set a maximum. Check the minimum size in your notice.</small>
    </div>}
  </section>;
}