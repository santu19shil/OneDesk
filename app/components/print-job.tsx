"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ToolFrame, ToolTitle } from "./workspace-frame";
import { calculateBill, money, type BillInput } from "@/lib/print-workflows";
import { downloadBlob } from "@/lib/download";
import { ServiceReceipt } from "./service-receipt";
import { WorkspaceLinks } from "./workspace-links";
import { PrintStudioButton } from "./universal-print";

type Rate = { sell: string; cost: string };
type Pricing = { bw: Rate; color: Rate; paperCost: string; paperCharge: string };
type Paper = "A4" | "A3" | "A5" | "Letter" | "Legal" | "Custom";
const emptyPricing = (): Pricing => ({ bw: { sell: "", cost: "" }, color: { sell: "", cost: "" }, paperCost: "", paperCharge: "" });
const papers: Paper[] = ["A4", "A3", "A5", "Letter", "Legal", "Custom"];
type Saved = { name: string; paper: Paper; pricing: Pricing; customW: string; customH: string };
const storageKey = "onedesk.print-prices.v1";
function validSaved(value: unknown): value is Saved {
  if (!value || typeof value !== "object") return false;
  const v = value as Saved;
  return typeof v.name === "string" && papers.includes(v.paper) && typeof v.customW === "string" && typeof v.customH === "string" &&
    !!v.pricing && [v.pricing.bw?.sell, v.pricing.bw?.cost, v.pricing.color?.sell, v.pricing.color?.cost, v.pricing.paperCost, v.pricing.paperCharge].every(x => typeof x === "string");
}
export function printElement(element: HTMLElement) {
  const frame = document.createElement("iframe");
  frame.className = "studio-print-frame"; frame.title = "Print preview";
  frame.srcdoc = '<!doctype html><html><head><title>Print preview</title><style>body{font:14px Arial,sans-serif;color:#111;margin:12mm}table{border-collapse:collapse;width:100%}td,th{padding:8px;border-bottom:1px solid #ccc;text-align:left}h1{font-size:22px}p{margin:8px 0}</style></head><body>' + element.innerHTML + "</body></html>";
  frame.onload = () => {
    const win = frame.contentWindow;
    if (!win) { frame.remove(); return; }
    win.addEventListener("afterprint", () => frame.remove(), { once: true });
    win.focus(); win.print();
    window.setTimeout(() => frame.remove(), 120000);
  };
  document.body.appendChild(frame);
}
export default function PrintJob() {
  const [pages, setPages] = useState("1"), [copies, setCopies] = useState("1");
  const [paper, setPaper] = useState<Paper>("A4"), [customW, setCustomW] = useState(""), [customH, setCustomH] = useState("");
  const [color, setColor] = useState<"bw" | "color">("bw"), [duplex, setDuplex] = useState(false);
  const [prices, setPrices] = useState<Record<string, Pricing>>({}), [extras, setExtras] = useState(""), [extraCost, setExtraCost] = useState(""), [discount, setDiscount] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]), [presetName, setPresetName] = useState(""), [notice, setNotice] = useState("");
  const billRef = useRef<HTMLElement>(null);
  useEffect(() => {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
      // Read browser-only storage after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(data)) setSaved(data.filter(validSaved).slice(0, 30));
    } catch { /* Storage is optional. */ }
  }, []);
  const key = paper === "Custom" ? "Custom:" + customW + "×" + customH : paper;
  const pricing = prices[key] ?? emptyPricing(), rate = pricing[color];
  function changePrice(patch: Partial<Pricing>) { setPrices(p => ({ ...p, [key]: { ...(p[key] ?? emptyPricing()), ...patch } })); }
  const input: BillInput = { pages, copies, duplex, rate: rate.sell, unitCost: rate.cost || "0", paperCost: pricing.paperCost || "0",
    paperCharge: pricing.paperCharge || "0", extras: extras || "0", extraCost: extraCost || "0", discount: discount || "0" };
  const result = useMemo(() => {
    try {
      if (paper === "Custom" && (![customW, customH].every(v => Number.isFinite(Number(v)) && Number(v) > 0))) throw new Error("Enter custom paper dimensions in mm.");
      return { bill: calculateBill(input), error: "" };
    } catch (e) { return { bill: null, error: e instanceof Error ? e.message : "Check the inputs." }; }
  // The individual values describe the complete bill input.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages, copies, duplex, rate.sell, rate.cost, pricing.paperCost, pricing.paperCharge, extras, extraCost, discount, paper, customW, customH]);
  const bill = result.bill;
  function reset() {
    setPages("1"); setCopies("1"); setPaper("A4"); setCustomW(""); setCustomH(""); setColor("bw"); setDuplex(false);
    setPrices({}); setExtras(""); setExtraCost(""); setDiscount(""); setNotice("Calculator cleared.");
  }
  function savePreset() {
    if (!presetName.trim() || (paper === "Custom" && (!Number(customW) || !Number(customH)))) { setNotice("Enter a preset name and valid paper dimensions."); return; }
    const next = [...saved.filter(s => s.name !== presetName.trim()), { name: presetName.trim(), paper, pricing, customW, customH }].slice(-30);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setSaved(next); setNotice("Pricing preset saved on this device."); }
    catch { setNotice("Browser storage is unavailable."); }
  }
  async function downloadBill() {
    if (!bill) return;
    try {
      const { PDFDocument, StandardFonts } = await import("pdf-lib");
      const pdf = await PDFDocument.create(), font = await pdf.embedFont(StandardFonts.Helvetica);
      const page = pdf.addPage([595.28, 841.89]);
      const rows = ["Deskplix - Estimated print bill", paper + " | " + (color === "bw" ? "Black & white" : "Color") + " | " + (duplex ? "Double-sided" : "Single-sided"),
        pages + " pages x " + copies + " copies", "Printed sides: " + bill.impressions, "Paper sheets: " + bill.sheets,
        "Printing: " + money(bill.printing), "Paper charge: " + money(bill.paperCharge), "Additional charges: " + money(bill.extras),
        "Discount: " + money(bill.discount), "Estimated customer charge: " + money(bill.total)];
      if (rate.cost) rows.push("Estimated cost: " + money(bill.cost), "Estimated profit: " + money(bill.profit));
      rows.push("Estimate only. Confirm actual charges with the print shop.");
      rows.forEach((line, i) => page.drawText(line, { x: 40, y: 790 - i * 25, size: i === 0 ? 18 : 12, font }));
      const bytes = await pdf.save();
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), "estimated-print-bill.pdf");
      setNotice("Bill downloaded.");
    } catch { setNotice("Unable to create the bill PDF."); }
  }
  const field = (label: string, value: string, set: (v: string) => void, step = "0.01") =>
    <label className="field-label">{label}<input className="mono" type="number" min={step === "1" ? "1" : "0"} step={step} placeholder={step === "1" ? "Enter count" : "0.00"} value={value} onChange={e => set(e.target.value)}/></label>;
  return <ToolFrame className="studio-tool">
    <ToolTitle>Print Job Calculator</ToolTitle><p>Estimate a customer bill and paper usage. Enter your own shop rates.</p>
    <WorkspaceLinks group="billing" current="Print Job Calculator"/>
    <div className="studio-section"><h3>Job details</h3><div className="studio-fields">
      {field("Pages per copy", pages, setPages, "1")}{field("Copies", copies, setCopies, "1")}
      <label className="field-label">Paper size<select value={paper} onChange={e => setPaper(e.target.value as Paper)}>{papers.map(p => <option key={p}>{p}</option>)}</select></label>
      <label className="field-label">Printing type<select value={color} onChange={e => setColor(e.target.value as typeof color)}><option value="bw">Black &amp; white</option><option value="color">Color</option></select></label>
      <label className="field-label">Sides<select value={duplex ? "double" : "single"} onChange={e => setDuplex(e.target.value === "double")}><option value="single">Single-sided</option><option value="double">Double-sided</option></select></label>
      {paper === "Custom" && <>{field("Paper width (mm)", customW, setCustomW)}{field("Paper height (mm)", customH, setCustomH)}</>}
    </div></div>
    <div className="studio-section"><h3>Shop pricing · INR</h3><div className="studio-fields">
      {(["bw", "color"] as const).map(kind => <div className="studio-rate" key={kind}><strong>{kind === "bw" ? "Black & white" : "Color"}</strong>
        {field("Selling rate / printed side", pricing[kind].sell, v => changePrice({ [kind]: { ...pricing[kind], sell: v } }))}
        {field("Internal cost / side (optional)", pricing[kind].cost, v => changePrice({ [kind]: { ...pricing[kind], cost: v } }))}</div>)}
      {field("Paper cost / sheet", pricing.paperCost, v => changePrice({ paperCost: v }))}
      {field("Paper charge / sheet", pricing.paperCharge, v => changePrice({ paperCharge: v }))}
      {field("Additional charges", extras, setExtras)}{field("Additional internal cost", extraCost, setExtraCost)}{field("Discount (INR)", discount, setDiscount)}
    </div></div>
    <div className="studio-section"><h3>Local pricing presets</h3><div className="studio-actions">
      <label className="field-label">Preset name<input value={presetName} maxLength={60} onChange={e => setPresetName(e.target.value)}/></label>
      <button className="plain-button" onClick={savePreset}>Save current rates</button>
      <label className="field-label">Load preset<select value="" onChange={e => {
        const p = saved.find(s => s.name === e.target.value); if (!p) return;
        const k = p.paper === "Custom" ? "Custom:" + p.customW + "×" + p.customH : p.paper;
        setPaper(p.paper); setCustomW(p.customW); setCustomH(p.customH); setPrices(prev => ({ ...prev, [k]: p.pricing })); setNotice("Pricing preset loaded.");
      }}><option value="">Select preset</option>{saved.map(s => <option key={s.name}>{s.name}</option>)}</select></label>
    </div></div>
    <section className="studio-section" ref={billRef}><h3>Estimated bill</h3>
      {bill ? <><p>{paper} · {color === "bw" ? "Black & white" : "Color"} · {duplex ? "Double-sided" : "Single-sided"}</p>
        <table className="studio-bill"><tbody>{[
          ["Printed sides", String(bill.impressions)], ["Paper sheets", String(bill.sheets)], ["Printing", money(bill.printing)],
          ["Paper charge", money(bill.paperCharge)], ["Additional charges", money(bill.extras)], ["Discount", money(bill.discount)],
          ["Estimated customer charge", money(bill.total)], ...(rate.cost ? [["Estimated internal cost", money(bill.cost)], ["Estimated profit", money(bill.profit)]] : []),
        ].map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td className="mono">{value}</td></tr>)}</tbody></table>
      </> : <p role="status">{result.error === "Selling rate must be a non-negative amount with up to two decimals." ? "Enter a selling rate for the selected printing type." : result.error}</p>}
      <p>Estimates only. Actual charges may differ.</p>
    </section>
    <div className="studio-actions"><button className="primary-action" disabled={!bill} onClick={() => billRef.current && printElement(billRef.current)}>Print bill</button>
      {bill && <PrintStudioButton settings={{ scale: "Actual size", margins: "None" }} getInputs={() => [
        { name: "estimated-bill.txt", blob: new Blob([billRef.current?.innerText ?? ""], { type: "text/plain" }) },
      ]}>Open bill in Print Studio</PrintStudioButton>}
      <button className="plain-button" disabled={!bill} onClick={downloadBill}>Download bill PDF</button><button className="plain-button" onClick={reset}>Reset calculator</button></div>
    {notice && <p role="status">{notice}</p>}
    <ServiceReceipt/>
  </ToolFrame>;
}
