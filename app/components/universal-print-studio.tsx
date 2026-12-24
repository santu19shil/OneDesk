"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RenderTask } from "pdfjs-dist";
import { canvasBlob } from "@/lib/file-size";
import { downloadBlob } from "@/lib/download";
import { paperMm } from "@/lib/print-workflows";
import { numberDraft } from "@/lib/number-draft";
import { defaultPrintSettings, loadPrintSession, printPdf, printPlan, renderPrintSheet, type PrintInput, type PrintSession, type PrintSettings } from "@/lib/universal-print";

const noInputs: PrintInput[] = [];
async function nativePrint(session: PrintSession, settings: PrintSettings, dpi: number, cancelled: () => boolean) {
  const plan = printPlan(session.pages, settings), urls: string[] = [];
  const frame = document.createElement("iframe"); frame.className = "studio-print-frame"; frame.title = "Print document";
  const cleanup = () => { frame.remove(); urls.forEach(url => URL.revokeObjectURL(url)); };
  try {
    for (let i = 0; i < plan.sheets.length; i++) {
      if (cancelled()) throw new Error("Printing cancelled.");
      const canvas = await renderPrintSheet(session.pages, settings, i, dpi);
      try { urls.push(URL.createObjectURL(await canvasBlob(canvas, "image/png", 1))); }
      finally { canvas.width = canvas.height = 0; }
      await new Promise<void>(resolve => setTimeout(resolve, 0));
    }
    if (cancelled()) throw new Error("Printing cancelled.");
    frame.srcdoc = `<!doctype html><html><head><title>Deskplix Print</title><style>
      @page{size:${plan.width}pt ${plan.height}pt;margin:0}html,body{margin:0;padding:0}
      img{display:block;width:${plan.width}pt;height:${plan.height}pt;break-after:page}img:last-child{break-after:auto}
      </style></head><body>${urls.map(url => `<img src="${url}" alt="Print sheet">`).join("")}</body></html>`;
    frame.onload = async () => {
      const win = frame.contentWindow;
      if (!win) { cleanup(); return; }
      try { await Promise.all(Array.from(frame.contentDocument?.images ?? []).map(img => img.decode())); }
      catch { cleanup(); return; }
      if (cancelled()) { cleanup(); return; }
      win.addEventListener("afterprint", cleanup, { once: true });
      win.focus(); win.print(); window.setTimeout(cleanup, 120000);
    };
    document.body.appendChild(frame);
  } catch (e) { cleanup(); throw e; }
}
export default function UniversalPrintStudio({ inputs = noInputs, initial }: { inputs?: PrintInput[]; initial?: Partial<PrintSettings> }) {
  const [files, setFiles] = useState<PrintInput[]>(inputs);
  const [settings, setSettings] = useState<PrintSettings>({ ...defaultPrintSettings, ...initial });
  const [numberDrafts, setNumberDrafts] = useState<Partial<Record<"customW" | "customH" | "copies" | "percent" | "marginMm", string>>>({});
  const [session, setSession] = useState<PrintSession | null>(null), [loading, setLoading] = useState(false);
  const [working, setWorking] = useState(false), [notice, setNotice] = useState("");
  const [sheet, setSheet] = useState(0), [dpi, setDpi] = useState(300), [previewValid, setPreviewValid] = useState(false);
  const generation = useRef(0);
  useEffect(() => {
    let alive = true, loaded: PrintSession | null = null;
    if (files.length) {
      // Synchronize the browser PDF/image resources with the selected files.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(true); setSession(null); setNotice("");
      loadPrintSession(files, () => !alive).then(result => {
        if (!alive) { result.dispose(); return; }
        loaded = result; setSession(result); setLoading(false); setSheet(0);
      }).catch(e => { if (alive) { setNotice(e instanceof Error ? e.message : "Unable to open files."); setLoading(false); } });
    } else { setLoading(false); setSession(null); }
    return () => { alive = false; loaded?.dispose(); };
  }, [files]);
  useEffect(() => () => { generation.current++; }, []);
  function change<K extends keyof PrintSettings>(key: K, value: PrintSettings[K]) {
    setSettings(s => ({ ...s, [key]: value })); setSheet(0); setPreviewValid(false); setNotice("");
  }
  function editNumber(key: keyof typeof numberDrafts, value: string) {
    setNumberDrafts(previous => ({ ...previous, [key]: value }));
    change(key, numberDraft(value));
  }
  const plan = useMemo(() => {
    try { return session ? { value: printPlan(session.pages, settings), error: "" } : { value: null, error: "" }; }
    catch (e) { return { value: null, error: e instanceof Error ? e.message : "Check print settings." }; }
  }, [session, settings]);
  const count = plan.value?.sheets.length ?? 0, shown = Math.min(sheet, Math.max(0, count - 1));
  function add(list: FileList | null) {
    if (list?.length) setFiles(prev => [...prev, ...Array.from(list).map(file => ({ name: file.name, blob: file }))]);
  }
  async function output(kind: "print" | "pdf") {
    if (!session || working || !previewValid) return;
    const token = generation.current, cancelled = () => token !== generation.current;
    setWorking(true); setNotice("Preparing output locally…");
    try {
      if (kind === "print") await nativePrint(session, settings, dpi, cancelled);
      else {
        const blob = await printPdf(session.pages, settings, cancelled, dpi);
        if (cancelled()) return;
        downloadBlob(blob, "print-studio.pdf");
      }
      if (!cancelled()) setNotice(kind === "print" ? "Print dialog opened. Choose your printer or Save as PDF there." : "PDF downloaded.");
    } catch (e) { if (!cancelled()) setNotice(e instanceof Error ? e.message : "Unable to prepare output."); }
    finally { if (!cancelled()) setWorking(false); }
  }
  const disabled = loading || working;
  return <div className="studio-tool print-studio">
    <p>Prepare documents locally. The browser print dialog selects the connected printer and its driver settings.</p>
    <section className="studio-section"><h3>1. Documents</h3>
      <label className="field-label">Add PDF, image or text files<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.txt" disabled={disabled}
        onChange={e => { add(e.target.files); e.target.value = ""; }}/></label>
      {files.length ? <ul className="file-list">{files.map((file, i) => <li key={i}><span>{file.name}</span>
        <button className="plain-button" disabled={disabled} onClick={() => { setPreviewValid(false); setFiles(v => v.filter((_, n) => n !== i)); }}>Remove</button></li>)}</ul> :
        <p className="studio-empty">Add files to start a print job.</p>}
      <button className="plain-button" disabled={disabled || !files.length} onClick={() => { setFiles([]); setPreviewValid(false); setNotice("Workspace cleared."); }}>Clear workspace</button>
      {loading && <p role="status">Loading documents locally…</p>}
    </section>
    <section className="studio-section"><h3>2. Print settings</h3>
      <fieldset disabled={disabled} className="studio-fields">
        <label className="field-label">Paper size<select value={settings.paper} onChange={e => change("paper", e.target.value as PrintSettings["paper"])}>
          {[...Object.keys(paperMm), "Custom", "Original"].map(p => <option key={p}>{p}</option>)}</select></label>
        <label className="field-label">Orientation<select disabled={settings.booklet} value={settings.orientation} onChange={e => change("orientation", e.target.value as PrintSettings["orientation"])}>
          <option>Portrait</option><option>Landscape</option></select></label>
        {settings.paper === "Custom" && <>{(["customW", "customH"] as const).map(k => <label className="field-label" key={k}>{k === "customW" ? "Width (mm)" : "Height (mm)"}
          <input type="number" min="20" max="1000" step="any" value={numberDrafts[k] ?? settings[k]} onChange={e => editNumber(k, e.target.value)}/></label>)}</>}
        <label className="field-label">Copies<input type="number" min="1" max="50" value={numberDrafts.copies ?? settings.copies} onChange={e => editNumber("copies", e.target.value)}/></label>
        <label className="field-label">Color<select value={settings.color} onChange={e => change("color", e.target.value as PrintSettings["color"])}><option>Color</option><option>Black &amp; White</option></select></label>
        <label className="field-label">Page range<input value={settings.range} placeholder="All, or 1, 3-5" onChange={e => change("range", e.target.value)}/></label>
        <label className="field-label">Pages per sheet<select disabled={settings.booklet} value={settings.perSheet} onChange={e => change("perSheet", Number(e.target.value))}>
          {[1, 2, 4, 6, 8, 9, 16].map(n => <option key={n}>{n}</option>)}</select></label>
        <label className="check-label"><input type="checkbox" checked={settings.booklet} onChange={e => {
          const booklet = e.target.checked;
          setSettings(s => ({ ...s, booklet, ...(booklet ? { orientation: "Landscape" as const, perSheet: 2, collated: true } : {}) }));
          setSheet(0); setPreviewValid(false);
        }}/> Booklet imposition</label>
        <label className="field-label">Scaling<select value={settings.scale} onChange={e => change("scale", e.target.value as PrintSettings["scale"])}>
          {["Actual size", "Fit", "Shrink", "Custom"].map(v => <option key={v}>{v}</option>)}</select></label>
        {settings.scale === "Custom" && <label className="field-label">Scale (%)<input type="number" min="10" max="200" step="any" value={numberDrafts.percent ?? settings.percent} onChange={e => editNumber("percent", e.target.value)}/></label>}
        <label className="field-label">Margins<select value={settings.margins} onChange={e => change("margins", e.target.value as PrintSettings["margins"])}>
          {["Default", "None", "Minimum", "Custom"].map(v => <option key={v}>{v}</option>)}</select></label>
        {settings.margins === "Custom" && <label className="field-label">Margin (mm)<input type="number" min="0" step="any" value={numberDrafts.marginMm ?? settings.marginMm} onChange={e => editNumber("marginMm", e.target.value)}/></label>}
        <label className="field-label">Collation<select disabled={settings.booklet} value={String(settings.collated)} onChange={e => change("collated", e.target.value === "true")}>
          <option value="true">Collated</option><option value="false">Uncollated</option></select></label>
        <label className="field-label">Output resolution<select value={dpi} onChange={e => setDpi(Number(e.target.value))}>
          {[100, 150, 200, 300].map(n => <option key={n} value={n}>{n} DPI</option>)}</select></label>
      </fieldset>
      <p>Default margins are 10 mm; Minimum is 3 mm in the prepared document. Hardware margins, duplex and printer selection are controlled in the native dialog.</p>
      {settings.booklet && <p>Booklet pages are padded to a multiple of four. Use duplex in the printer dialog, check the flip edge, and test one sheet before printing the full run.</p>}
    </section>
    <section className="studio-section"><h3>3. Preview and output</h3>
      {plan.error && <p role="alert">{plan.error}</p>}
      {session && count > 0 && <><label className="field-label">Preview sheet<select value={shown} onChange={e => { setSheet(Number(e.target.value)); setPreviewValid(false); }}>
        {Array.from({ length: count }, (_, i) => <option key={i} value={i}>Sheet {i + 1} of {count}</option>)}</select></label>
        <PrintPreview session={session} settings={settings} sheet={shown} onValid={setPreviewValid}/></>}
      <p>For physical dimensions, select Actual Size / 100% in the native dialog and set its copies to 1. The prepared output already includes the selected copies.</p>
      <p>Print Studio renders pages as images. Saved PDFs retain the chosen physical size but do not retain editable text or forms.</p>
      <div className="studio-actions"><button className="primary-action" disabled={disabled || !count || !previewValid} onClick={() => output("print")}>Print / choose printer</button>
        <button className="plain-button" disabled={disabled || !count || !previewValid} onClick={() => output("pdf")}>Save as PDF</button></div>
      {notice && <p role="status">{notice}</p>}
    </section>
  </div>;
}
function PrintPreview({ session, settings, sheet, onValid }: { session: PrintSession; settings: PrintSettings; sheet: number; onValid: (v: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), [error, setError] = useState("");
  useEffect(() => {
    let alive = true; const tasks = new Set<RenderTask>();
    onValid(false);
    const timer = setTimeout(() => {
      renderPrintSheet(session.pages, settings, sheet, 85, tasks).then(canvas => {
        if (alive && ref.current) {
          ref.current.width = canvas.width; ref.current.height = canvas.height; ref.current.getContext("2d")?.drawImage(canvas, 0, 0);
          setError(""); onValid(true);
        }
        canvas.width = canvas.height = 0;
      }).catch(e => { if (alive) setError(e instanceof Error ? e.message : "Preview failed."); });
    }, 100);
    return () => { alive = false; clearTimeout(timer); tasks.forEach(t => t.cancel()); };
  }, [session, settings, sheet, onValid]);
  return <>{error && <p role="alert">{error}</p>}<canvas ref={ref} className="print-preview-canvas" role="img" aria-label="Print sheet preview"/></>;
}
