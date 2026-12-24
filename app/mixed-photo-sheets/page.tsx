"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import { CropControls, PhotoPreview, PhotoUpload, useStudioPhotos } from "@/components/studio-photos";
import { canPlace, packSheets, paperMm, photoMm, type Placement, type SheetSpec } from "@/lib/print-workflows";
import { printSheets, sheetImage, sheetPdf, type SheetStyle } from "@/lib/sheet-export";
import { downloadBlob } from "@/lib/download";
import { PrintStudioButton } from "@/components/universal-print";
import { WorkspaceLinks } from "@/components/workspace-links";

type Preset = keyof typeof photoMm | "Custom";
type Customer = { preset: Preset; width: string; height: string; copies: string };
type Position = Pick<Placement, "x" | "y" | "sheet">;
const defaults = (): Customer => ({ preset: "35×45 mm", width: "35", height: "45", copies: "4" });
const papers = ["4×6 inch", "5×7 inch", "A4", "A5", "Custom"] as const;
type Paper = typeof papers[number];
function numeric(value: string, label: string, min: number, max: number) {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || n < min || n > max) throw new Error(label + " must be between " + min + " and " + max + ".");
  return n;
}
export default function MixedPhotoSheets() {
  const queue = useStudioPhotos(), { photos } = queue;
  const [customers, setCustomers] = useState<Record<number, Customer>>({});
  const [selected, setSelected] = useState<number | null>(null), [paper, setPaper] = useState<Paper>("4×6 inch");
  const [orientation, setOrientation] = useState<"Portrait" | "Landscape">("Portrait");
  const [customW, setCustomW] = useState("210"), [customH, setCustomH] = useState("297");
  const [margin, setMargin] = useState("3"), [gap, setGap] = useState("2"), [color, setColor] = useState("#ffffff");
  const [cutLines, setCutLines] = useState(true), [dpi, setDpi] = useState(300);
  const [positions, setPositions] = useState<Record<string, Position>>({}), [sheet, setSheet] = useState(0);
  const [optimize, setOptimize] = useState(true), [working, setWorking] = useState(false);
  const drag = useRef<{ id: string; x: number; y: number; startX: number; startY: number } | null>(null);
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  const current = photos.find(p => p.id === selected) ?? photos[0];
  const config = (id: number) => customers[id] ?? defaults();
  const currentConfig = current ? config(current.id) : null;
  const previewRatio = currentConfig ? currentConfig.preset === "Custom"
    ? Number(currentConfig.height) / Number(currentConfig.width)
    : photoMm[currentConfig.preset][1] / photoMm[currentConfig.preset][0] : 1;
  const previewHeight = Number.isFinite(previewRatio) && previewRatio > 0 && previewRatio < 10 ? Math.round(180 * previewRatio) : 180;
  function change(id: number, patch: Partial<Customer>) {
    setCustomers(prev => ({ ...prev, [id]: { ...(prev[id] ?? defaults()), ...patch } })); setPositions({});
  }
  const layout = useMemo(() => {
    try {
      let [width, height] = paper === "Custom" ? [numeric(customW, "Paper width", 20, 1000), numeric(customH, "Paper height", 20, 1000)] : [...paperMm[paper]];
      if ((orientation === "Portrait" && width > height) || (orientation === "Landscape" && height > width)) [width, height] = [height, width];
      const spec: SheetSpec = { width, height, margin: numeric(margin, "Margin", 0, 100), gap: numeric(gap, "Spacing", 0, 100) };
      const items = photos.flatMap(p => {
        const c = customers[p.id] ?? defaults();
        const [w, h] = c.preset === "Custom" ? [numeric(c.width, "Photo width", 5, 500), numeric(c.height, "Photo height", 5, 500)] : photoMm[c.preset];
        const count = numeric(c.copies, "Copies", 1, 500);
        if (!Number.isInteger(count)) throw new Error("Copy counts must be whole numbers.");
        return Array.from({ length: count }, (_, n) => ({ id: p.id + "-" + n, customer: p.id, w, h }));
      });
      let placements = packSheets(items, spec, optimize);
      for (const [id, position] of Object.entries(positions)) {
        const p = placements.find(v => v.id === id);
        if (p) {
          const candidate = { ...p, ...position };
          if (canPlace(candidate, placements, spec)) placements = placements.map(v => v.id === id ? candidate : v);
        }
      }
      return { spec, placements, error: "" };
    } catch (error) { return { spec: null, placements: [], error: error instanceof Error ? error.message : "Invalid layout." }; }
  }, [photos, customers, paper, customW, customH, orientation, margin, gap, optimize, positions]);
  const { spec, placements } = layout;
  const count = placements.reduce((n, p) => Math.max(n, p.sheet + 1), 0), shown = Math.min(sheet, Math.max(0, count - 1));
  const style: SheetStyle | null = spec ? { spec, color, dpi, cutLines } : null;
  const remaining = spec ? Math.max(0, (spec.width - 2 * spec.margin) * (spec.height - 2 * spec.margin) * count - placements.reduce((n, p) => n + p.w * p.h, 0)) : 0;
  function move(p: Placement, x: number, y: number) {
    if (!spec) return;
    const candidate = { ...p, x, y };
    if (canPlace(candidate, placements, spec)) setPositions(prev => ({ ...prev, [p.id]: { x, y, sheet: p.sheet } }));
  }
  async function exportFile(kind: "pdf" | "png" | "jpeg" | "print") {
    if (!style || !placements.length || working) return;
    const token = generation.current, cancelled = () => token !== generation.current;
    setWorking(true); queue.setMessage("Preparing print sheets locally…");
    try {
      if (kind === "print") await printSheets(photos, placements, style, cancelled);
      else {
        const blob = kind === "pdf" ? await sheetPdf(photos, placements, style, cancelled) : await sheetImage(photos, placements, shown, style, kind);
        if (cancelled()) return;
        downloadBlob(blob, kind === "pdf" ? "customer-photo-sheets.pdf" : "photo-sheet-" + (shown + 1) + "." + (kind === "jpeg" ? "jpg" : kind));
      }
      if (cancelled()) return;
      queue.setMessage(kind === "print" ? "Print preview opened. Select Actual Size / 100%." : "Export ready.");
    } catch (error) { if (!cancelled()) queue.setMessage(error instanceof Error ? error.message : "Export failed."); }
    finally { if (!cancelled()) setWorking(false); }
  }
  function reset() {
    queue.clear(); setCustomers({}); setPositions({}); setSelected(null); setSheet(0); setOptimize(true);
    setPaper("4×6 inch"); setOrientation("Portrait"); setCustomW("210"); setCustomH("297");
    setMargin("3"); setGap("2"); setColor("#ffffff"); setCutLines(true); setDpi(300);
  }
  const numberField = (label: string, value: string, set: (v: string) => void) => <label className="field-label">{label}
    <input className="mono" type="number" min="0" step="any" value={value} onChange={e => { set(e.target.value); setPositions({}); }}/></label>;
  return <ToolFrame className="studio-tool"><ToolTitle>Mixed Customer Photo Sheet Maker</ToolTitle>
    <WorkspaceLinks group="photo" current="Mixed Customer Photo Sheet Maker"/>
    <p>Arrange different customers’ photos at their physical sizes. Print at Actual Size / 100%.</p>
    <section className="studio-section"><h3>1. Add and size photos</h3><PhotoUpload busy={queue.busy || working} onFiles={queue.add}/>
      {!photos.length && <p className="studio-empty">Add customer photos to start a sheet.</p>}
      <div className="studio-photo-list">{photos.map((p, index) => {
        const c = config(p.id);
        return <article className="studio-customer" key={p.id}>
          <button className="studio-select-photo" aria-pressed={current?.id === p.id} onClick={() => setSelected(p.id)}>
            <PhotoPreview photo={p}/><span>{p.name}</span></button>
          <label className="field-label">Photo size<select value={c.preset} onChange={e => change(p.id, { preset: e.target.value as Preset })}>
            {[...Object.keys(photoMm), "Custom"].map(k => <option key={k}>{k}</option>)}</select></label>
          {c.preset === "Custom" && <div className="studio-fields">
            <label className="field-label">Width (mm)<input type="number" min="5" max="500" value={c.width} onChange={e => change(p.id, { width: e.target.value })}/></label>
            <label className="field-label">Height (mm)<input type="number" min="5" max="500" value={c.height} onChange={e => change(p.id, { height: e.target.value })}/></label></div>}
          <label className="field-label">Copies<input type="number" min="1" max="500" step="1" value={c.copies} onChange={e => change(p.id, { copies: e.target.value })}/></label>
          <div className="studio-actions"><button className="plain-button" disabled={index === 0} onClick={() => { queue.reorder(p.id, -1); setOptimize(false); setPositions({}); }}>Earlier</button>
            <button className="plain-button" disabled={index === photos.length - 1} onClick={() => { queue.reorder(p.id, 1); setOptimize(false); setPositions({}); }}>Later</button>
            <button className="plain-button" onClick={() => { queue.remove(p.id); setPositions({}); }}>Remove</button></div>
        </article>;
      })}</div>
      {current && <div className="studio-crop-controls"><h4>Crop selected photo · {current.name}</h4>
        <PhotoPreview photo={current} width={180} height={Math.max(1, previewHeight)}/>
        <CropControls photo={current} onChange={crop => queue.update(current.id, crop)}/></div>}
    </section>
    <section className="studio-section"><h3>2. Sheet settings</h3><div className="studio-fields">
      <label className="field-label">Paper size<select value={paper} onChange={e => { setPaper(e.target.value as Paper); setPositions({}); setSheet(0); }}>{papers.map(p => <option key={p}>{p}</option>)}</select></label>
      <label className="field-label">Orientation<select value={orientation} onChange={e => { setOrientation(e.target.value as typeof orientation); setPositions({}); }}>
        <option>Portrait</option><option>Landscape</option></select></label>
      {paper === "Custom" && <>{numberField("Paper width (mm)", customW, setCustomW)}{numberField("Paper height (mm)", customH, setCustomH)}</>}
      {numberField("Margin (mm)", margin, setMargin)}{numberField("Spacing (mm)", gap, setGap)}
      <label className="field-label">Background color<input type="color" value={color} onChange={e => setColor(e.target.value)}/></label>
      <label className="field-label">Resolution<select value={dpi} onChange={e => setDpi(Number(e.target.value))}><option value={150}>150 DPI</option><option value={300}>300 DPI</option></select></label>
      <label className="check-label"><input type="checkbox" checked={cutLines} onChange={e => setCutLines(e.target.checked)}/> Cut lines</label>
    </div><div className="studio-actions"><button className="plain-button" onClick={() => { setPositions({}); setOptimize(true); setSheet(0); }}>Optimize layout</button>
      <button className="plain-button" onClick={() => setPositions({})}>Reset positions</button></div></section>
    <section className="studio-section"><h3>3. Preview and download</h3>
      {layout.error && <p role="alert">{layout.error}</p>}
      {spec && count > 0 && <>
        <p className="mono">{placements.length} photos · {count} sheets · {remaining.toFixed(0)} mm² unused across sheets</p>
        <label className="field-label">Preview sheet<select value={shown} onChange={e => setSheet(Number(e.target.value))}>{Array.from({ length: count }, (_, i) => <option key={i} value={i}>Sheet {i + 1}</option>)}</select></label>
        <p>Drag a photo to reposition it, or focus it and use arrow keys. Photos stay within the margins.</p>
        <div className="studio-sheet" style={{ aspectRatio: spec.width + "/" + spec.height, backgroundColor: color }}>
          {placements.filter(p => p.sheet === shown).map(p => {
            const photo = photos.find(v => v.id === p.customer)!;
            return <button key={p.id} className={"studio-placement" + (cutLines ? " cut-line" : "")}
              aria-label={photo.name + ", copy " + (Number(p.id.split("-")[1]) + 1)}
              style={{ left: p.x / spec.width * 100 + "%", top: p.y / spec.height * 100 + "%", width: p.w / spec.width * 100 + "%", height: p.h / spec.height * 100 + "%" }}
              onPointerDown={e => { const r = e.currentTarget.parentElement!.getBoundingClientRect();
                drag.current = { id: p.id, x: e.clientX, y: e.clientY, startX: p.x, startY: p.y }; e.currentTarget.setPointerCapture(e.pointerId);
                if (!r.width || !r.height) drag.current = null;
              }}
              onPointerMove={e => { const d = drag.current; if (!d || d.id !== p.id) return; const r = e.currentTarget.parentElement!.getBoundingClientRect();
                move(p, d.startX + (e.clientX - d.x) / r.width * spec.width, d.startY + (e.clientY - d.y) / r.height * spec.height); }}
              onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
              onKeyDown={e => { const d = e.shiftKey ? 5 : .5, directions: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
                const delta = directions[e.key]; if (delta) { e.preventDefault(); move(p, p.x + delta[0], p.y + delta[1]); } }}>
              <PhotoPreview photo={photo} width={140} height={Math.max(1, Math.round(140 * p.h / p.w))}/>
            </button>;
          })}
        </div>
      </>}
      <div className="studio-actions"><button className="primary-action" disabled={!count || working} onClick={() => exportFile("pdf")}>Download PDF · all sheets</button>
        {style && count > 0 && <PrintStudioButton settings={{ paper: "Custom", customW: spec!.width, customH: spec!.height, orientation, margins: "None", scale: "Actual size" }}
          getInputs={async () => [{ name: "customer-photo-sheets.pdf", blob: await sheetPdf(photos, placements, style) }]}/>}
        <button className="plain-button" disabled={!count || working} onClick={() => exportFile("jpeg")}>JPG · current sheet</button>
        <button className="plain-button" disabled={!count || working} onClick={() => exportFile("png")}>PNG · current sheet</button>
        <button className="plain-button" disabled={!count || working} onClick={() => exportFile("print")}>Print preview</button>
        <button className="plain-button" disabled={working || queue.busy} onClick={reset}>Clear workspace</button></div>
    </section>
    {(working || queue.busy || queue.message) && <p role="status">{working || queue.busy ? "Processing locally…" : queue.message}</p>}
  </ToolFrame>;
}
