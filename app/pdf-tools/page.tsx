"use client";

import { ToolFrame, ToolTitle, useWorkspaceParams } from "@/components/workspace-frame";


import { lazy, Suspense, useEffect, useState } from "react";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import { parsePages } from "@/lib/pdf-pages";
import { validateLocalFile } from "@/lib/file-validation";
import { downloadBlob } from "@/lib/download";
import { useIntake } from "@/components/intake";
import { SizeTarget } from "@/components/size-target";
import { compressPdf } from "@/lib/compress-pdf";
import { formatBytes, targetBytes, type SizeUnit } from "@/lib/file-size";
import { notify, recordProcessed } from "@/lib/feedback";
import { PrintStudioButton } from "@/components/universal-print";
import { WorkspaceLinks } from "@/components/workspace-links";
const PdfAdvanced = lazy(() => import("@/components/pdf-advanced"));

const operations = [
  ["merge", "Merge PDF"], ["split", "Split PDF"], ["rotate", "Rotate PDF"],
  ["compress", "Compress to Exact Size"], ["extract", "Extract pages"], ["delete", "Delete pages"],
  ["number", "Page numbers"], ["watermark", "Watermark"], ["metadata", "Edit metadata"],
  ["image", "Images to PDF"],
] as const;
type Operation = (typeof operations)[number][0];


export default function PdfToolsPage() {
  return <Suspense fallback={<p role="status">Loading PDF tools…</p>}><PdfToolsWorkspace/></Suspense>;
}

function PdfToolsWorkspace() {
  const workspaceParams = useWorkspaceParams();
  const { file: incomingFile, clear } = useIntake();
  const [operation, setOperation] = useState<Operation>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [pages, setPages] = useState("");
  const [text, setText] = useState("");
  const [rotation, setRotation] = useState("90");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("200");
  const [unit, setUnit] = useState<SizeUnit>("KB");
  const [progress, setProgress] = useState(0);
  const [advanced, setAdvanced] = useState(false);
  /* eslint-disable react-hooks/set-state-in-effect -- Adopt files queued by the intake provider. */
  useEffect(() => {
    if (incomingFile) {
      try { validateLocalFile(incomingFile, "pdf"); }
      catch (error) { setMessage(error instanceof Error ? error.message : "Invalid file."); clear(); return; }
      // Adopt the local file supplied by the portal.
      setFiles([incomingFile]);
      clear();
    }
  }, [incomingFile, clear]);
  /* eslint-enable react-hooks/set-state-in-effect */
  // Apply the requested tool after hydration on statically rendered pages.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const value = new URLSearchParams(workspaceParams?.toString() ?? window.location.search).get("tool");
    const found = operations.find(([id]) => id === value);
    setOperation(found?.[0] ?? "merge");
    const target = new URLSearchParams(workspaceParams?.toString() ?? window.location.search).get("target");
    setTarget(target || "200");
  }, [workspaceParams]);
  /* eslint-enable react-hooks/set-state-in-effect */
  function selectOperation(next: Operation) {
    setOperation(next); setFiles([]); setPages(""); setText(""); setMessage("");
  }
  function selectFiles(list: FileList | null) {
    const selected = Array.from(list ?? []);
    try { selected.forEach(file => validateLocalFile(file, operation === "image" ? "pdf-image" : "pdf")); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Invalid file."); return; }
    if (!selected.length) return;
    setFiles(previous => operation === "merge" || operation === "image" ? [...previous, ...selected] : selected); setMessage("");
  }
  async function process() {
    if (!files.length || busy) return;
    setBusy(true); setMessage("");
    try {
      if (operation === "compress") {
        setProgress(0);
        const limit = targetBytes(target, unit);
        const output = await compressPdf(files[0], limit, setProgress);
        if (output.size > limit) throw new Error("Unable to meet the target.");
        downloadBlob(output, "compressed.pdf");
        recordProcessed(files.reduce((sum, file) => sum + file.size, 0));
        notify("PDF compressed: " + formatBytes(output.size) + ".");
        setMessage("Original: " + formatBytes(files[0].size) + " → Output: " + formatBytes(output.size) + " (Target: " + target + " " + unit + ")");
        return;
      }
      let output: PDFDocument;
      if (operation === "merge") {
        if (files.length < 2) throw new Error("Select at least two PDFs to merge.");
        output = await PDFDocument.create();
        for (const file of files) {
          const source = await PDFDocument.load(await file.arrayBuffer());
          for (const page of await output.copyPages(source, source.getPageIndices())) output.addPage(page);
        }
      } else if (operation === "image") {
        output = await PDFDocument.create();
        for (const file of files) {
          const bytes = await file.arrayBuffer();
          const image = /\.png$/i.test(file.name) ? await output.embedPng(bytes) : await output.embedJpg(bytes);
          const page = output.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
      } else {
        const source = await PDFDocument.load(await files[0].arrayBuffer());
        output = source;
        if (operation === "split") {
          if (source.getPageCount() < 2) throw new Error("Choose a PDF with at least two pages to split.");
          for (const index of source.getPageIndices()) {
            const part = await PDFDocument.create();
            part.addPage((await part.copyPages(source, [index]))[0]);
            const bytes = await part.save();
            downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), "page-" + (index + 1) + ".pdf");
          }
          setMessage("Pages prepared for download."); return;
        }
        if (operation === "extract" || operation === "delete") {
          const selected = parsePages(pages, source.getPageCount());
          const keep = operation === "extract" ? selected : source.getPageIndices().filter(i => !selected.includes(i));
          if (!keep.length) throw new Error("The output must contain at least one page.");
          output = await PDFDocument.create();
          for (const page of await output.copyPages(source, keep)) output.addPage(page);
        }
        if (operation === "rotate") source.getPages().forEach(page => page.setRotation(degrees((page.getRotation().angle + Number(rotation)) % 360)));
        if (operation === "number") source.getPages().forEach((page, i) => page.drawText(String(i + 1), { x: 24, y: 20, size: 12 }));
        if (operation === "watermark") {
          if (!text.trim()) throw new Error("Enter watermark text.");
          source.getPages().forEach(page => page.drawText(text.trim(), { x: 24, y: 40, size: 20, color: rgb(.3, .3, .3), opacity: .5 }));
        }
        if (operation === "metadata") {
          if (!text.trim()) throw new Error("Enter a document title.");
          source.setTitle(text.trim());
        }
      }
      const bytes = await output.save();
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), operation + ".pdf");
      if (operation === "merge" || operation === "image") recordProcessed(files.reduce((sum, file) => sum + file.size, 0));
      setMessage("Your PDF is ready.");
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unable to process this file.";
      setMessage(/encrypt|password/i.test(detail) ? "This PDF is password-protected. Use an unlocked copy." :
        /no pdf|parse|invalid.*pdf|failed to parse/i.test(detail) ? "This PDF could not be read. Choose a valid PDF." : detail);
    }
    finally { setBusy(false); }
  }
  return <ToolFrame>
    <ToolTitle>PDF Tools</ToolTitle><p>Process PDF files in your browser.</p>
    <WorkspaceLinks group="pdf" current="PDF Tools"/>
    <div className="tool-workbench">
      <nav className="operation-nav" aria-label="PDF operations">
        {operations.map(([id, label]) => <button key={id} type="button" aria-pressed={operation === id} onClick={() => selectOperation(id)} disabled={busy}>{label}</button>)}
      </nav>
      <section className="work-panel">
        <h2>{operations.find(([id]) => id === operation)?.[1]}</h2>
        <label className="field-label" htmlFor="pdf-file">Choose {operation === "image" ? "images" : "PDF files"}</label>
        <input key={operation} id="pdf-file" type="file" accept={operation === "image" ? "image/png,image/jpeg" : ".pdf,application/pdf"}
          multiple={operation === "merge" || operation === "image"} onChange={e => { selectFiles(e.target.files); e.target.value = ""; }} disabled={busy}/>
        {files.length > 0 && <ul className="file-list">{files.map((file, i) => <li key={i}>{file.name} <button type="button" disabled={busy} onClick={() => setFiles(previous => previous.filter((_, index) => index !== i))} aria-label={"Remove " + file.name}>Remove</button></li>)}</ul>}
        {(operation === "extract" || operation === "delete") && <label className="field-label">Pages<input value={pages} onChange={e => setPages(e.target.value)} placeholder="1, 3-5"/></label>}
        {operation === "rotate" && <label className="field-label">Rotation<select value={rotation} onChange={e => setRotation(e.target.value)}>
          <option value="90">90 degrees clockwise</option><option value="270">90 degrees counterclockwise</option><option value="180">180 degrees</option>
        </select></label>}
        {(operation === "watermark" || operation === "metadata") && <label className="field-label">{operation === "watermark" ? "Watermark text" : "Document title"}
          <input value={text} onChange={e => setText(e.target.value)}/></label>}
        {operation === "compress" && <><SizeTarget pdf value={target} unit={unit} onValue={setTarget} onUnit={setUnit}/>
          <p>When needed, compression renders pages as images. Selectable text, links and forms may be lost. Supports up to 40 pages.</p></>}
        <button className="primary-action" disabled={busy || !files.length || (operation === "merge" && files.length < 2)} onClick={process}>
          {busy ? "Processing..." : "Process PDF"}
        </button>
        {files.length > 0 && <PrintStudioButton getInputs={() => files.map(file => ({ name: file.name, blob: file }))}>Print selected files</PrintStudioButton>}
        {busy && operation === "compress" && <progress value={progress} max="100" aria-label="Compression progress"/>}
        {message && <p role="status" className={operation === "compress" ? "metrics" : undefined}>{message}</p>}
      </section>
    </div>
    <section className="studio-section"><h3>PDF &amp; Document Workbench</h3>
      <button className="plain-button" aria-expanded={advanced} onClick={() => setAdvanced(v => !v)}>{advanced ? "Close advanced tools" : "Open preview, OCR & advanced tools"}</button>
      {advanced && <Suspense fallback={<p role="status">Loading workbench…</p>}><PdfAdvanced selected={files}/></Suspense>}
    </section>
  </ToolFrame>;
}
