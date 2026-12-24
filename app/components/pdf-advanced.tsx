"use client";

import { useEffect, useRef, useState } from "react";
import type { Worker } from "tesseract.js";
import { PDFDocument, PDFTextField, PDFCheckBox, PDFDropdown, PDFRadioGroup } from "pdf-lib";
import { comparePdfs, openPdf, pdfCanvas, pdfImages, redactPdf, reorderPdf, type Redaction } from "@/lib/pdf-workbench";
import { zipPhotos } from "@/lib/photo-workflows";
import { downloadBlob } from "@/lib/download";
import { numberDraft, validIntegerDraft } from "@/lib/number-draft";

const modes = ["Preview", "Reorder", "PDF to images", "Fill form", "Signature", "Headers & footers", "Compare", "Redact", "OCR"] as const;
type Mode = typeof modes[number];
type Field = { name: string; type: "text" | "check" | "choice"; value: string; options?: string[] };
function PdfPreview({ file, page, onPageCount, marks = [], onMark }: {
  file: File; page: number; onPageCount: (n: number) => void; marks?: Redaction[]; onMark?: (r: Redaction) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null), start = useRef<{ x: number; y: number } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true, close: (() => void) | undefined;
    (async () => {
      const pdf = await openPdf(file); close = pdf.close;
      if (!alive) { close(); return; }
      onPageCount(pdf.doc.numPages);
      const image = await pdfCanvas(pdf.doc, Math.min(page, pdf.doc.numPages), 1);
      if (alive && canvas.current) {
        canvas.current.width = image.width; canvas.current.height = image.height;
        const ctx = canvas.current.getContext("2d")!; ctx.drawImage(image, 0, 0); ctx.fillStyle = "#000";
        marks.filter(r => r.page === page).forEach(r => ctx.fillRect(r.x * image.width, r.y * image.height, r.w * image.width, r.h * image.height));
        setError("");
      }
      image.width = image.height = 0;
    })().catch(e => { if (alive) setError(e instanceof Error ? e.message : "Preview failed."); });
    return () => { alive = false; close?.(); };
  }, [file, page, onPageCount, marks]);
  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
  }
  return <>{error && <p role="alert">{error}</p>}<canvas ref={canvas} className="pdf-advanced-preview" role="img" aria-label="PDF page preview"
    onPointerDown={e => { if (onMark) { start.current = point(e); e.currentTarget.setPointerCapture(e.pointerId); } }}
    onPointerUp={e => { if (!start.current || !onMark) return; const a = start.current, b = point(e); start.current = null;
      const w = Math.abs(a.x - b.x), h = Math.abs(a.y - b.y);
      if (w > .005 && h > .005) onMark({ page, x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w, h });
    }} onPointerCancel={() => { start.current = null; }}/></>;
}
export default function PdfAdvanced({ selected }: { selected: File[] }) {
  const [mode, setMode] = useState<Mode>("Preview"), [files, setFiles] = useState<File[]>([]), [signature, setSignature] = useState<File | null>(null);
  const [page, setPage] = useState(1), [pageCount, setPageCount] = useState(1), [order, setOrder] = useState("");
  const [pageDraft, setPageDraft] = useState("1");
  const validPage = validIntegerDraft(pageDraft, 1, pageCount);
  const [header, setHeader] = useState(""), [footer, setFooter] = useState(""), [stamp, setStamp] = useState("");
  const [signatureBox, setSignatureBox] = useState({ x: "5", y: "80", width: "25" });
  const [fields, setFields] = useState<Field[]>([]), [marks, setMarks] = useState<Redaction[]>([]);
  const [rect, setRect] = useState({ x: "10", y: "10", w: "30", h: "10" });
  const [language, setLanguage] = useState<"eng" | "hin">("eng"), [ocr, setOcr] = useState(""), [comparison, setComparison] = useState<{ page: number; changed: number }[]>([]);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const worker = useRef<Worker | null>(null), generation = useRef(0);
  useEffect(() => () => { generation.current++; void worker.current?.terminate(); }, []);
  const file = files[0];
  function choose(next: File[]) {
    setFiles(next); setPage(1); setPageDraft("1"); setPageCount(1); setFields([]); setMarks([]); setOcr(""); setComparison([]); setMessage("");
    if (mode === "Fill form" && next[0]) {
      setBusy(true);
      // Read only the local form fields.
      void next[0].arrayBuffer().then(bytes => PDFDocument.load(bytes)).then(doc => {
        const list: Field[] = [];
        for (const f of doc.getForm().getFields()) {
          const name = f.getName();
          if (f instanceof PDFTextField) list.push({ name, type: "text", value: f.getText() ?? "" });
          else if (f instanceof PDFCheckBox) list.push({ name, type: "check", value: f.isChecked() ? "yes" : "no" });
          else if (f instanceof PDFDropdown || f instanceof PDFRadioGroup) list.push({ name, type: "choice", value: f.getSelected()?.toString() ?? "", options: f.getOptions() });
        }
        setFields(list); if (!list.length) setMessage("No supported fillable fields found.");
      }).catch(() => setMessage("Unable to read form fields.")).finally(() => setBusy(false));
    }
  }
  function addMark(r: Redaction) { setMarks(v => [...v, r]); }
  function markFromFields() {
    const [x, y, w, h] = [rect.x, rect.y, rect.w, rect.h].map(v => numberDraft(v) / 100);
    if (![x, y, w, h].every(Number.isFinite) || x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > 1 || y + h > 1) { setMessage("Rectangle must be within the page."); return; }
    addMark({ page, x, y, w, h }); setMessage("Redaction added.");
  }
  async function run() {
    if (!file || busy || !validPage) return;
    setBusy(true); setMessage("Processing locally…"); const token = generation.current;
    try {
      let output: Blob | null = null, name = "document.pdf";
      if (mode === "Reorder") output = await reorderPdf(file, order);
      if (mode === "PDF to images") { output = await zipPhotos(await pdfImages(file)); name = "pdf-pages.zip"; }
      if (mode === "Redact") output = await redactPdf(file, marks);
      if (mode === "Fill form" || mode === "Signature" || mode === "Headers & footers") {
        const doc = await PDFDocument.load(await file.arrayBuffer());
        if (mode === "Fill form") {
          for (const f of fields) {
            const field = doc.getForm().getField(f.name);
            if (field instanceof PDFTextField) field.setText(f.value);
            else if (field instanceof PDFCheckBox) { if (f.value === "yes") field.check(); else field.uncheck(); }
            else if ((field instanceof PDFDropdown || field instanceof PDFRadioGroup) && f.value) field.select(f.value);
          }
        } else if (mode === "Signature") {
          if (!signature) throw new Error("Choose a PNG or JPG signature image.");
          const bytes = await signature.arrayBuffer(), image = /\.png$/i.test(signature.name) ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
          const p = doc.getPage(page - 1), x = numberDraft(signatureBox.x) / 100 * p.getWidth();
          const top = numberDraft(signatureBox.y) / 100 * p.getHeight(), width = numberDraft(signatureBox.width) / 100 * p.getWidth();
          const height = width * image.height / image.width, y = p.getHeight() - top - height;
          if (![x, y, width, height].every(Number.isFinite) || x < 0 || y < 0 || width <= 0 || x + width > p.getWidth()) throw new Error("Signature must fit within the page.");
          p.drawImage(image, { x, y, width, height });
        } else {
          if (!header.trim() && !footer.trim() && !stamp.trim()) throw new Error("Enter header, footer or stamp text.");
          doc.getPages().forEach(p => {
            if (header) p.drawText(header, { x: 24, y: p.getHeight() - 24, size: 10 });
            if (footer) p.drawText(footer, { x: 24, y: 14, size: 10 });
            if (stamp) p.drawText(stamp, { x: 24, y: p.getHeight() / 2, size: 24 });
          });
        }
        output = new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" });
      }
      if (mode === "Compare") {
        if (!files[1]) throw new Error("Choose two PDFs.");
        const result = await comparePdfs(file, files[1]); if (token === generation.current) setComparison(result);
      }
      if (mode === "OCR") {
        let image: HTMLCanvasElement | Blob = file, close: (() => void) | undefined;
        if (/\.pdf$/i.test(file.name)) { const pdf = await openPdf(file); close = pdf.close; image = await pdfCanvas(pdf.doc, page, 3); }
        try {
          const { createWorker } = await import("tesseract.js");
          const base = window.location.origin + "/ocr";
          const w = await createWorker(language, 1, { workerPath: base + "/worker.min.js", corePath: base + "/core-lstm.js",
            langPath: base, workerBlobURL: false, cacheMethod: "none",
            logger: m => { if (token === generation.current) setMessage(m.status + " " + Math.round(m.progress * 100) + "%"); },
            errorHandler: () => {} });
          if (token !== generation.current) { await w.terminate(); return; }
          worker.current = w;
          try { const result = await w.recognize(image); if (token === generation.current) setOcr(result.data.text); }
          finally { await w.terminate(); worker.current = null; }
        } finally { close?.(); if (image instanceof HTMLCanvasElement) image.width = image.height = 0; }
      }
      if (token !== generation.current) return;
      if (output) downloadBlob(output, name);
      setMessage(output ? "Download ready." : "Processing complete.");
    } catch (e) { if (token === generation.current) setMessage(e instanceof Error ? e.message : "Unable to process this document."); }
    finally { if (token === generation.current) setBusy(false); }
  }
  const isPdf = !!file && /\.pdf$/i.test(file.name);
  return <section className="studio-section"><h3>Advanced PDF workbench</h3>
    <div className="studio-actions" role="group" aria-label="Advanced PDF tools">{modes.map(m => <button key={m} className="plain-button" aria-pressed={mode === m} disabled={busy}
      onClick={() => { setMode(m); setFiles([]); setPage(1); setPageDraft("1"); setPageCount(1); setFields([]); setMarks([]); setMessage(""); setOcr(""); setComparison([]); }}>{m}</button>)}</div>
    <label className="field-label">Choose {mode === "OCR" ? "PDF or image" : mode === "Compare" ? "two PDFs" : "PDF"}<input type="file"
      accept={mode === "OCR" ? ".pdf,image/jpeg,image/png,image/webp" : ".pdf,application/pdf"} multiple={mode === "Compare"} disabled={busy}
      onChange={e => { choose(Array.from(e.target.files ?? [])); e.target.value = ""; }}/></label>
    {!!selected.length && <button className="plain-button" disabled={busy} onClick={() => choose(selected)}>Use current files</button>}
    {files.length > 0 && <p>{files.map(f => f.name).join(" · ")}</p>}
    {isPdf && <label className="field-label">Page<input type="number" min="1" max={pageCount} step="1" value={pageDraft} aria-invalid={!validPage}
      onChange={e => { const value = e.target.value; setPageDraft(value); if (validIntegerDraft(value, 1, pageCount)) setPage(Number(value)); }}/>
      {!validPage && <span role="alert">Enter a page from 1 to {pageCount}.</span>}</label>}
    {file && isPdf && (mode === "Preview" || mode === "Redact" || mode === "Signature" || mode === "OCR") &&
      <PdfPreview file={file} page={page} onPageCount={setPageCount} marks={marks} onMark={mode === "Redact" ? addMark : undefined}/>}
    {mode === "Reorder" && <label className="field-label">Complete page order<input value={order} placeholder="3, 1, 2" onChange={e => setOrder(e.target.value)}/></label>}
    {mode === "Fill form" && fields.map((f, i) => <label className="field-label" key={f.name}>{f.name}
      {f.type === "check" ? <input type="checkbox" checked={f.value === "yes"} onChange={e => setFields(v => v.map((x, n) => n === i ? { ...x, value: e.target.checked ? "yes" : "no" } : x))}/> :
        f.type === "choice" ? <select value={f.value} onChange={e => setFields(v => v.map((x, n) => n === i ? { ...x, value: e.target.value } : x))}>
          <option value="">Select</option>{f.options?.map(o => <option key={o}>{o}</option>)}</select> :
          <input value={f.value} onChange={e => setFields(v => v.map((x, n) => n === i ? { ...x, value: e.target.value } : x))}/>}</label>)}
    {mode === "Signature" && <label className="field-label">Signature image<input type="file" accept="image/png,image/jpeg" onChange={e => setSignature(e.target.files?.[0] ?? null)}/></label>}
    {mode === "Signature" && <div className="studio-fields">{(["x", "y", "width"] as const).map(k => <label className="field-label" key={k}>
      {k === "x" ? "Left" : k === "y" ? "Top" : "Width"} (%)<input type="number" min="0" max="100" value={signatureBox[k]}
        onChange={e => setSignatureBox(v => ({ ...v, [k]: e.target.value }))}/></label>)}</div>}
    {mode === "Headers & footers" && <div className="studio-fields">{([["Header", header, setHeader], ["Footer", footer, setFooter], ["Stamp", stamp, setStamp]] as const).map(([label, value, set]) =>
      <label className="field-label" key={label}>{label}<input value={value} maxLength={100} onChange={e => set(e.target.value)}/></label>)}</div>}
    {mode === "Redact" && <><p>Drag across the preview or enter a rectangle as percentages. Export rasterizes every page and removes original text and form data. Review the result carefully.</p>
      <div className="studio-fields">{(["x", "y", "w", "h"] as const).map(k => <label className="field-label" key={k}>{{ x: "Left", y: "Top", w: "Width", h: "Height" }[k]} (%)<input type="number" min="0" max="100" value={rect[k]} onChange={e => setRect(r => ({ ...r, [k]: e.target.value }))}/></label>)}</div>
      <button className="plain-button" disabled={!validPage} onClick={markFromFields}>Add rectangle</button>
      {marks.map((r, i) => <button className="plain-button" key={i} onClick={() => setMarks(v => v.filter((_, n) => n !== i))}>Remove mark {i + 1} · page {r.page}</button>)}</>}
    {mode === "OCR" && <label className="field-label">Language<select value={language} onChange={e => setLanguage(e.target.value as typeof language)}><option value="eng">English</option><option value="hin">Hindi</option></select></label>}
    {mode !== "Preview" && <button className="primary-action" disabled={!file || busy || !validPage || (mode === "Redact" && !marks.length) || (mode === "Fill form" && !fields.length)}
      onClick={run}>{busy ? "Processing…" : mode === "OCR" ? "Recognize selected page" : mode === "Compare" ? "Compare PDFs" : "Export result"}</button>}
    {comparison.length > 0 && <ul>{comparison.map(r => <li key={r.page}>Page {r.page}: {r.changed}% pixels changed</li>)}</ul>}
    {mode === "OCR" && ocr && <><label className="field-label">Recognized text<textarea rows={8} value={ocr} onChange={e => setOcr(e.target.value)}/></label>
      <button className="plain-button" onClick={() => downloadBlob(new Blob([ocr], { type: "text/plain" }), "recognized.txt")}>Download text</button></>}
    {message && <p role="status">{message}</p>}
  </section>;
}
