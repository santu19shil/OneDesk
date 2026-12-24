"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import { CropEditor, ScanPreview } from "@/components/scanner-crop";
import { decodeScan, defaultSettings, detectCorners, fullCorners, movePage, rotateScan, videoFrame, type Corners, type ScanMode, type ScanSettings } from "@/lib/document-scanner";
import { exportPage, exportPdf, thumbnailOf, type Orientation, type PaperSize, type ScanPage } from "@/lib/scanner-export";
import { downloadBlob } from "@/lib/download";
import { PrintStudioButton } from "@/components/universal-print";
import { WorkspaceLinks } from "@/components/workspace-links";

const steps = ["Capture or Upload", "Crop & Enhance", "Arrange Pages", "Preview & Download"];
const modes: [ScanMode, string][] = [["original", "Original"], ["bw", "Black & White"], ["gray", "Grayscale"], ["color", "Color document"]];
const maxPages = 12;
const maxPixels = 24_000_000;

function release(page: ScanPage) {
  page.source.width = page.source.height = 0;
  page.thumbnail.width = page.thumbnail.height = 0;
}

export default function DocumentScannerPage() {
  const [pages, setPages] = useState<ScanPage[]>([]);
  const pageRef = useRef<ScanPage[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const generation = useRef(0);
  const cameraRequest = useRef(0);
  const nextId = useRef(1);
  const dragged = useRef<number | null>(null);
  const [paper, setPaper] = useState<PaperSize>("A4");
  const [orientation, setOrientation] = useState<Orientation>("Portrait");
  const [confirmReset, setConfirmReset] = useState(false);
  const current = pages.find(p => p.id === selected);

  const commit = useCallback((next: ScanPage[]) => { pageRef.current = next; setPages(next); }, []);
  const stopCamera = useCallback(() => {
    cameraRequest.current++;
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setStream(null);
  }, []);
  useEffect(() => {
    const clear = () => {
      generation.current++; cameraRequest.current++;
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      pageRef.current.forEach(release); pageRef.current = [];
    };
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setPages([]); setSelected(null); setStep(0); setStream(null); setBusy(false); setConfirmReset(false);
      setMessage("Scanner cleared.");
    };
    window.addEventListener("pagehide", clear);
    window.addEventListener("pageshow", restore);
    return () => { window.removeEventListener("pagehide", clear); window.removeEventListener("pageshow", restore); clear(); };
  }, []);
  useEffect(() => {
    if (video.current && stream) video.current.srcObject = stream;
  }, [stream]);
  function reset() {
    generation.current++; stopCamera();
    pageRef.current.forEach(release); commit([]);
    setSelected(null); setStep(0); setBusy(false); setConfirmReset(false);
    setPaper("A4"); setOrientation("Portrait"); setMessage("Scanner cleared.");
  }
  function go(next: number) {
    if (next !== 0) stopCamera();
    setStep(next); setMessage(""); setConfirmReset(false);
  }
  function update(id: number, patch: Partial<ScanPage>) {
    commit(pageRef.current.map(p => p.id === id ? { ...p, ...patch } : p));
  }
  function addSource(source: HTMLCanvasElement, name: string) {
    const existing = pageRef.current;
    const pixels = existing.reduce((sum, p) => sum + p.source.width * p.source.height, 0);
    if (existing.length >= maxPages || pixels + source.width * source.height > maxPixels) {
      source.width = source.height = 0;
      throw new Error("Device memory limit reached. Export or reset before adding more pages.");
    }
    const corners = detectCorners(source);
    const page: ScanPage = { id: nextId.current++, name, source, thumbnail: thumbnailOf(source),
      corners: corners ?? fullCorners(), detected: !!corners, settings: { ...defaultSettings } };
    commit([...existing, page]);
    return page.id;
  }
  async function upload(files: FileList | null) {
    if (!files?.length || busy) return;
    const list = Array.from(files), token = generation.current;
    stopCamera(); setBusy(true); setMessage("");
    let first: number | null = null;
    const errors: string[] = [];
    for (const file of list) {
      try {
        if (pageRef.current.length >= maxPages) { errors.push("Maximum 12 pages reached."); break; }
        const source = await decodeScan(file);
        if (token !== generation.current) { source.width = source.height = 0; return; }
        const id = addSource(source, file.name);
        if (first === null) first = id;
      } catch (error) { errors.push(file.name + ": " + (error instanceof Error ? error.message : "Unable to read image.")); }
    }
    if (token !== generation.current) return;
    setBusy(false);
    if (first !== null) { setSelected(first); setStep(1); }
    setMessage(errors.join(" "));
  }
  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) { setMessage("Camera access requires a secure connection. Use Upload images or Take photo instead."); return; }
    const request = ++cameraRequest.current;
    setMessage(""); setBusy(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      if (request !== cameraRequest.current) { media.getTracks().forEach(t => t.stop()); return; }
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = media; setStream(media);
    } catch {
      if (request === cameraRequest.current) setMessage("Camera access was denied or unavailable. Allow camera access in your browser, or upload an image.");
    } finally { if (request === cameraRequest.current) setBusy(false); }
  }
  function capture() {
    if (!video.current) return;
    try {
      const id = addSource(videoFrame(video.current), "Camera page " + (pages.length + 1));
      setSelected(id); setMessage("Page captured. Capture another or continue to crop.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Capture failed."); }
  }
  function editSettings(patch: Partial<ScanSettings>) {
    if (current) update(current.id, { settings: { ...current.settings, ...patch } });
  }
  function rotate(id: number) {
    const page = pageRef.current.find(p => p.id === id);
    if (!page) return;
    const source = rotateScan(page.source), thumbnail = thumbnailOf(source);
    const transformed = page.corners.map(p => ({ x: 1 - p.y, y: p.x }));
    const corners = [transformed[3], transformed[0], transformed[1], transformed[2]] as Corners;
    update(id, { source, thumbnail, corners }); release(page);
  }
  function remove(id: number) {
    const page = pageRef.current.find(p => p.id === id);
    if (!page) return;
    const next = pageRef.current.filter(p => p.id !== id);
    commit(next); release(page);
    if (selected === id) setSelected(next[0]?.id ?? null);
    if (!next.length) go(0);
  }
  function reorder(from: number, to: number) {
    commit(movePage(pageRef.current, from, to));
  }
  async function download(type: "pdf" | "jpg" | "png", page?: ScanPage) {
    if (busy || !pages.length) return;
    const token = generation.current;
    setBusy(true); setMessage("Preparing download…");
    try {
      await new Promise<void>(resolve => setTimeout(resolve, 30));
      if (token !== generation.current) return;
      const blob = type === "pdf" ? await exportPdf(pageRef.current, paper, orientation) : page ? await exportPage(page, type) : null;
      if (token !== generation.current || !blob) return;
      const index = page ? pageRef.current.findIndex(p => p.id === page.id) + 1 : 0;
      downloadBlob(blob, type === "pdf" ? "scanned-document.pdf" : "scan-page-" + index + "." + type);
      setMessage("Download ready.");
    } catch (error) { if (token === generation.current) setMessage(error instanceof Error ? error.message : "Export failed."); }
    finally { if (token === generation.current) setBusy(false); }
  }

  return <ToolFrame className="scanner-tool">
    <ToolTitle>Smart Document Scanner</ToolTitle>
    <WorkspaceLinks group="pdf" current="Smart Document Scanner"/>
    <p className="scanner-privacy">Your documents stay on your device.</p>
    <nav className="scanner-steps" aria-label="Scanner steps">
      {steps.map((label, i) => <button key={label} type="button" aria-current={step === i ? "step" : undefined}
        disabled={busy || (i > 0 && !pages.length)} onClick={() => go(i)}>{i + 1}. {label}</button>)}
    </nav>
    <section className="scanner-panel" aria-label={steps[step]}>
      <h2>{step + 1}. {steps[step]}</h2>
      {step === 0 && <>
        <p>Capture a page with your camera or select JPG, PNG or WebP images. Up to 12 pages, 20 MB per image.</p>
        <div className="scanner-actions">
          <button className="primary-action" disabled={busy || pages.length >= maxPages} onClick={startCamera}>Open camera</button>
          <label className="scanner-file plain-button">Upload images<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || pages.length >= maxPages}
            onChange={e => { const files = e.target.files; void upload(files); e.target.value = ""; }}/></label>
          <label className="scanner-file plain-button">Take photo<input type="file" accept="image/*" capture="environment" disabled={busy || pages.length >= maxPages}
            onChange={e => { const files = e.target.files; void upload(files); e.target.value = ""; }}/></label>
        </div>
        {stream && <div className="scanner-camera"><video ref={video} autoPlay playsInline muted aria-label="Camera preview"/>
          <div className="scanner-actions"><button className="primary-action" disabled={busy || pages.length >= maxPages} onClick={capture}>Capture page</button>
            <button className="plain-button" onClick={stopCamera}>Stop camera</button></div></div>}
        {!pages.length && <p className="scanner-empty">No pages yet. Add an image to start scanning.</p>}
      </>}
      {step === 1 && current && <>
        <div className="scanner-actions"><label className="field-label">Page<select value={current.id} disabled={busy} onChange={e => setSelected(Number(e.target.value))}>
          {pages.map((p, i) => <option key={p.id} value={p.id}>Page {i + 1} · {p.name}</option>)}</select></label></div>
        <p>{current.detected ? "Document boundaries suggested. Adjust the corners if needed." : "Adjust the corners to fit the document."} Drag a corner or use arrow keys.</p>
        <CropEditor page={current} onChange={corners => update(current.id, { corners })}/>
        <div className="scanner-actions">
          <button className="plain-button" disabled={busy} onClick={() => {
            const corners = detectCorners(current.source);
            update(current.id, { corners: corners ?? fullCorners(), detected: !!corners });
            setMessage(corners ? "Suggested boundaries restored." : "No confident boundary found. Adjust corners manually.");
          }}>Auto-detect</button>
          <button className="plain-button" disabled={busy} onClick={() => update(current.id, { corners: fullCorners(), detected: false })}>Full image</button>
          <button className="plain-button" disabled={busy} onClick={() => rotate(current.id)}>Rotate 90°</button>
        </div>
        <div className="scanner-settings">
          <label className="field-label">Enhancement<select value={current.settings.mode} disabled={busy} onChange={e => {
            const mode = e.target.value as ScanMode;
            editSettings(mode === "original" ? { ...defaultSettings, mode, contrast: 0, brightness: 0, shadows: false, sharpen: false } : { ...defaultSettings, mode });
          }}>{modes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          {(["brightness", "contrast"] as const).map(key => <label className="field-label" key={key}>{key === "brightness" ? "Brightness" : "Contrast"} <span className="mono">{current.settings[key]}</span>
            <input type="range" min="-80" max="80" value={current.settings[key]} disabled={busy} onChange={e => editSettings({ [key]: Number(e.target.value) })}/></label>)}
          {(["shadows", "sharpen"] as const).map(key => <label className="check-label" key={key}><input type="checkbox" checked={current.settings[key]} disabled={busy}
            onChange={e => editSettings({ [key]: e.target.checked })}/>{key === "shadows" ? "Reduce shadows" : "Sharpen text"}</label>)}
        </div>
        <h3>Enhanced preview</h3><ScanPreview page={current}/>
      </>}
      {step === 2 && <>
        <p>Drag pages to reorder, or use the move buttons. Rotate or remove pages as needed.</p>
        <div className="scanner-pages">{pages.map((page, index) => <article className="scanner-page" key={page.id} draggable={!busy}
          onDragStart={() => { dragged.current = page.id; }} onDragEnd={() => { dragged.current = null; }}
          onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (dragged.current !== null && !busy) reorder(pageRef.current.findIndex(p => p.id === dragged.current), index); dragged.current = null; }}>
          <ScanPreview page={page} small/><strong>Page {index + 1}</strong><span className="scanner-name">{page.name}</span>
          <div className="scanner-actions">
            <button className="plain-button" disabled={busy || index === 0} onClick={() => reorder(index, index - 1)} aria-label={"Move page " + (index + 1) + " earlier"}>↑</button>
            <button className="plain-button" disabled={busy || index === pages.length - 1} onClick={() => reorder(index, index + 1)} aria-label={"Move page " + (index + 1) + " later"}>↓</button>
            <button className="plain-button" disabled={busy} onClick={() => rotate(page.id)}>Rotate</button>
            <button className="plain-button" disabled={busy} onClick={() => remove(page.id)}>Delete</button>
            <button className="plain-button" disabled={busy} onClick={() => { setSelected(page.id); go(1); }}>Edit</button>
          </div>
        </article>)}</div>
      </>}
      {step === 3 && <>
        <div className="scanner-actions">
          <label className="field-label">PDF page size<select value={paper} disabled={busy} onChange={e => setPaper(e.target.value as PaperSize)}>
            {(["A4", "Letter", "Original"] as const).map(p => <option key={p}>{p}</option>)}</select></label>
          <label className="field-label">Orientation<select value={orientation} disabled={busy} onChange={e => setOrientation(e.target.value as Orientation)}>
            {(["Portrait", "Landscape"] as const).map(o => <option key={o}>{o}</option>)}</select></label>
          <button className="primary-action" disabled={busy || !pages.length} onClick={() => download("pdf")}>Download PDF</button>
        </div>
        <p>PDF export uses high-quality images. Pages are fitted to the selected paper size.</p>
        <PrintStudioButton settings={{ paper: paper === "Original" ? "Original" : paper === "Letter" ? "Letter" : "A4", orientation, margins: "None", scale: "Actual size" }}
          getInputs={async () => [{ name: "scanned-document.pdf", blob: await exportPdf(pages, paper, orientation) }]}/>
        {current && <div className="scanner-inspect">
          <label className="field-label">Inspect page<select value={current.id} disabled={busy} onChange={e => setSelected(Number(e.target.value))}>
            {pages.map((p, i) => <option key={p.id} value={p.id}>Page {i + 1} · {p.name}</option>)}
          </select></label>
          <ScanPreview page={current}/>
        </div>}
        <div className="scanner-pages">{pages.map((page, index) => <article className="scanner-page" key={page.id}>
          <ScanPreview page={page} small/><strong>Page {index + 1}</strong>
          <div className="scanner-actions"><button className="plain-button" disabled={busy} onClick={() => download("jpg", page)}>Download JPG</button>
            <button className="plain-button" disabled={busy} onClick={() => download("png", page)}>Download PNG</button></div>
        </article>)}</div>
      </>}
      {message && <p className="scanner-message" role="status">{message}</p>}
      {busy && <p role="status">Processing locally…</p>}
      <div className="scanner-actions scanner-navigation">
        {step > 0 && <button className="plain-button" disabled={busy} onClick={() => go(step - 1)}>Back</button>}
        {step === 0 && !!pages.length && <button className="primary-action" disabled={busy} onClick={() => { setSelected(selected ?? pages[0].id); go(1); }}>Crop &amp; enhance</button>}
        {step > 0 && step < 3 && <button className="primary-action" disabled={busy || !pages.length} onClick={() => go(step + 1)}>{step === 1 ? "Arrange pages" : "Preview & download"}</button>}
        {pages.length > 0 && step > 0 && <button className="plain-button" disabled={busy} onClick={() => go(0)}>Add pages</button>}
        {pages.length > 0 && !confirmReset && <button className="plain-button" disabled={busy} onClick={() => setConfirmReset(true)}>Reset scanner</button>}
        {confirmReset && <><span>Clear all pages?</span><button className="plain-button" onClick={reset}>Clear pages</button>
          <button className="plain-button" onClick={() => setConfirmReset(false)}>Cancel</button></>}
      </div>
    </section>
  </ToolFrame>;
}
