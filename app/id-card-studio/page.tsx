"use client";

import { useEffect, useRef, useState } from "react";
import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import { PrintStudioButton } from "@/components/universal-print";
import { drawCard, type CardDesign } from "@/lib/id-card";
import { canvasBlob } from "@/lib/file-size";
import { withDpi } from "@/lib/sheet-export";
import { downloadBlob } from "@/lib/download";
import { WorkspaceLinks } from "@/components/workspace-links";

function useCardAsset() {
  const [image, setImage] = useState<HTMLCanvasElement | null>(null), [error, setError] = useState("");
  const current = useRef<HTMLCanvasElement | null>(null), generation = useRef(0);
  useEffect(() => () => { generation.current++; if (current.current) current.current.width = current.current.height = 0; }, []);
  async function load(file?: File) {
    const token = ++generation.current;
    setError("");
    if (!file) { if (current.current) current.current.width = current.current.height = 0; current.current = null; setImage(null); return; }
    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 20 * 1024 * 1024) throw new Error("Choose a JPG, PNG or WebP under 20 MB.");
      const bitmap = await createImageBitmap(file);
      try {
        if (bitmap.width * bitmap.height > 50_000_000) throw new Error("Image dimensions are too large.");
        const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(bitmap.width * scale)); c.height = Math.max(1, Math.round(bitmap.height * scale));
        c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
        if (token !== generation.current) { c.width = c.height = 0; return; }
        if (current.current) current.current.width = current.current.height = 0;
        current.current = c; setImage(c);
      } finally { bitmap.close(); }
    } catch (e) { if (token === generation.current) setError(e instanceof Error ? e.message : "Image could not be read."); }
  }
  return { image, error, load };
}
async function cardPdf(design: CardDesign, sides: ("Front" | "Back")[]) {
  const { PDFDocument } = await import("pdf-lib"), pdf = await PDFDocument.create();
  for (const side of sides) {
    const canvas = drawCard(design, side, 300);
    try {
      const img = await pdf.embedJpg(await (await canvasBlob(canvas, "image/jpeg", .97)).arrayBuffer());
      const w = design.width * 72 / 25.4, h = design.height * 72 / 25.4;
      pdf.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
    } finally { canvas.width = canvas.height = 0; }
  }
  return new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
}
export default function IdCardStudio() {
  const photo = useCardAsset(), logo = useCardAsset();
  const [name, setName] = useState(""), [id, setId] = useState(""), [role, setRole] = useState(""), [organization, setOrganization] = useState("");
  const [back, setBack] = useState(""), [width, setWidth] = useState("85.6"), [height, setHeight] = useState("54");
  const [orientation, setOrientation] = useState<"Landscape" | "Portrait">("Landscape");
  const [theme, setTheme] = useState<CardDesign["theme"]>("Classic"), [side, setSide] = useState<"Front" | "Back">("Front");
  const [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);
  let w = Number(width), h = Number(height);
  if ((orientation === "Landscape" && h > w) || (orientation === "Portrait" && w > h)) [w, h] = [h, w];
  const design: CardDesign = { name, id, role, organization, back, width: w, height: h, theme, photo: photo.image, logo: logo.image };
  useEffect(() => {
    const target = preview.current; if (!target) return;
    try {
      const c = drawCard(design, side, 96);
      target.width = c.width; target.height = c.height; target.getContext("2d")?.drawImage(c, 0, 0); c.width = c.height = 0;
    } catch { target.width = target.height = 1; }
  // Repaint when any card field changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, id, role, organization, back, w, h, theme, photo.image, logo.image, side]);
  async function download(format: "pdf" | "png" | "jpeg") {
    setBusy(true); setMessage("");
    try {
      let blob: Blob;
      if (format === "pdf") blob = await cardPdf(design, back.trim() ? ["Front", "Back"] : ["Front"]);
      else {
        const c = drawCard(design, side, 300);
        try { blob = await withDpi(await canvasBlob(c, "image/" + format, .97), 300); }
        finally { c.width = c.height = 0; }
      }
      downloadBlob(blob, "organization-card." + (format === "jpeg" ? "jpg" : format)); setMessage("Download ready.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Export failed."); } finally { setBusy(false); }
  }
  return <ToolFrame className="studio-tool"><ToolTitle>ID Card Layout Studio</ToolTitle>
    <WorkspaceLinks group="print" current="ID Card Layout Studio"/>
    <p>Create school, employee, visitor or organization cards. These layouts are not government credentials.</p>
    <section className="studio-section"><h3>Card details</h3><div className="studio-fields">
      {([["Name", name, setName], ["ID number", id, setId], ["Designation", role, setRole], ["Organization", organization, setOrganization]] as const).map(([label, value, set]) =>
        <label className="field-label" key={label}>{label}<input value={value} maxLength={100} onChange={e => set(e.target.value)}/></label>)}
      <label className="field-label">Template<select value={theme} onChange={e => setTheme(e.target.value as typeof theme)}><option>Classic</option><option>Minimal</option></select></label>
      <label className="field-label">Size<select value={width === "85.6" && height === "54" ? "CR80" : "Custom"} onChange={e => { if (e.target.value === "CR80") { setWidth("85.6"); setHeight("54"); } else { setWidth("86"); setHeight("54"); } }}>
        <option>CR80</option><option>Custom</option></select></label>
      <label className="field-label">Width (mm)<input type="number" min="25" max="200" value={width} onChange={e => setWidth(e.target.value)}/></label>
      <label className="field-label">Height (mm)<input type="number" min="25" max="200" value={height} onChange={e => setHeight(e.target.value)}/></label>
      <label className="field-label">Orientation<select value={orientation} onChange={e => setOrientation(e.target.value as typeof orientation)}><option>Landscape</option><option>Portrait</option></select></label>
      <label className="field-label">Photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => photo.load(e.target.files?.[0])}/></label>
      <label className="field-label">Logo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => logo.load(e.target.files?.[0])}/></label>
    </div>{(photo.error || logo.error) && <p role="alert">{photo.error || logo.error}</p>}
      <label className="field-label">Back text, one line per entry<textarea rows={4} maxLength={600} value={back} onChange={e => setBack(e.target.value)}/></label>
    </section>
    <section className="studio-section"><h3>Preview and export</h3><div className="studio-actions">
      {(["Front", "Back"] as const).map(s => <button key={s} className="plain-button" aria-pressed={side === s} onClick={() => setSide(s)}>{s}</button>)}</div>
      <canvas ref={preview} className="studio-output-preview" role="img" aria-label={side + " card preview"}/>
      <div className="studio-actions"><button className="primary-action" disabled={busy} onClick={() => download("pdf")}>Download PDF</button>
        <button className="plain-button" disabled={busy} onClick={() => download("png")}>PNG · {side}</button>
        <button className="plain-button" disabled={busy} onClick={() => download("jpeg")}>JPG · {side}</button>
        <PrintStudioButton settings={{ paper: "Custom", customW: w, customH: h, orientation, margins: "None", scale: "Actual size" }}
          getInputs={async () => [{ name: "organization-card.pdf", blob: await cardPdf(design, back.trim() ? ["Front", "Back"] : ["Front"]) }]}>Print card</PrintStudioButton></div>
      <p>PDF includes the front and, when back text is provided, the back. Set duplex in the printer dialog if required.</p>
      {message && <p role="status">{message}</p>}
    </section>
  </ToolFrame>;
}
