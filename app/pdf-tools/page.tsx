"use client";

import { useEffect, useState } from "react";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import { parsePages } from "@/lib/pdf-pages";
import { downloadBlob } from "@/lib/download";

const operations = [
  ["merge", "Merge PDF"], ["split", "Split PDF"], ["rotate", "Rotate PDF"],
  ["compress", "Compress PDF"], ["extract", "Extract pages"], ["delete", "Delete pages"],
  ["number", "Page numbers"], ["watermark", "Watermark"], ["metadata", "Edit metadata"],
  ["image", "Images to PDF"],
] as const;
type Operation = (typeof operations)[number][0];


export default function PdfToolsPage() {
  const [operation, setOperation] = useState<Operation>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [pages, setPages] = useState("");
  const [text, setText] = useState("");
  const [rotation, setRotation] = useState("90");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  // Apply the requested tool after hydration on statically rendered pages.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("tool");
    const found = operations.find(([id]) => id === value);
    if (found) setOperation(found[0]);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  function selectOperation(next: Operation) {
    setOperation(next); setFiles([]); setPages(""); setText(""); setMessage("");
  }
  function selectFiles(list: FileList | null) {
    const selected = Array.from(list ?? []);
    const valid = selected.every(file => operation === "image" ? /\.(png|jpe?g)$/i.test(file.name) : /\.pdf$/i.test(file.name));
    if (!valid) { setFiles([]); setMessage(operation === "image" ? "Choose PNG or JPEG images." : "Choose PDF files."); return; }
    setFiles(selected); setMessage("");
  }
  async function process() {
    if (!files.length || busy) return;
    setBusy(true); setMessage("");
    try {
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
      setMessage("Your PDF is ready.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to process this file."); }
    finally { setBusy(false); }
  }
  return <main>
    <h1>PDF Tools</h1><p>Process PDF files in your browser.</p>
    <div className="tool-workbench">
      <nav className="operation-nav" aria-label="PDF operations">
        {operations.map(([id, label]) => <button key={id} type="button" aria-pressed={operation === id} onClick={() => selectOperation(id)} disabled={busy}>{label}</button>)}
      </nav>
      <section className="work-panel">
        <h2>{operations.find(([id]) => id === operation)?.[1]}</h2>
        <label className="field-label" htmlFor="pdf-file">Choose {operation === "image" ? "images" : "PDF files"}</label>
        <input key={operation} id="pdf-file" type="file" accept={operation === "image" ? "image/png,image/jpeg" : ".pdf,application/pdf"}
          multiple={operation === "merge" || operation === "image"} onChange={e => selectFiles(e.target.files)} disabled={busy}/>
        {files.length > 0 && <ul className="file-list">{files.map((file, i) => <li key={i}>{file.name}</li>)}</ul>}
        {(operation === "extract" || operation === "delete") && <label className="field-label">Pages<input value={pages} onChange={e => setPages(e.target.value)} placeholder="1, 3-5"/></label>}
        {operation === "rotate" && <label className="field-label">Rotation<select value={rotation} onChange={e => setRotation(e.target.value)}>
          <option value="90">90 degrees clockwise</option><option value="270">90 degrees counterclockwise</option><option value="180">180 degrees</option>
        </select></label>}
        {(operation === "watermark" || operation === "metadata") && <label className="field-label">{operation === "watermark" ? "Watermark text" : "Document title"}
          <input value={text} onChange={e => setText(e.target.value)}/></label>}
        {operation === "compress" && <p>Rewrites the PDF with compressed object streams. File size may vary.</p>}
        <button className="primary-action" disabled={busy || !files.length || (operation === "merge" && files.length < 2)} onClick={process}>
          {busy ? "Processing..." : "Process PDF"}
        </button>
        {message && <p role="status">{message}</p>}
      </section>
    </div>
  </main>;
}
