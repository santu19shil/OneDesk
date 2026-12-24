"use client";

import { useEffect, useMemo, useState } from "react";
import { money } from "@/lib/print-workflows";
import { PrintStudioButton } from "./universal-print";
import { downloadBlob } from "@/lib/download";

const services = ["Printing", "Photocopy", "Scanning", "Photo", "Lamination", "Custom"] as const;
type Service = typeof services[number];
type Line = { id: number; service: Service; label: string; quantity: string; rate: string };
const key = "onedesk.service-prices.v1";
function paise(value: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) throw new Error("Enter non-negative rates with up to two decimals.");
  const n = Math.round(Number(value) * 100);
  if (!Number.isSafeInteger(n) || n > 100_000_000) throw new Error("Amount is too large.");
  return n;
}
export function ServiceReceipt() {
  const [rates, setRates] = useState<Partial<Record<Service, string>>>({});
  const [lines, setLines] = useState<Line[]>([{ id: 1, service: "Printing", label: "", quantity: "1", rate: "" }]);
  const [serial, setSerial] = useState(2), [discount, setDiscount] = useState(""), [extra, setExtra] = useState(""), [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) || "{}");
      if (stored && typeof stored === "object") {
        const valid: Partial<Record<Service, string>> = {};
        for (const s of services) { const v = (stored as Record<string, unknown>)[s]; if (typeof v === "string") valid[s] = v; }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRates(valid);
      }
    } catch { /* Storage is optional. */ }
  }, []);
  const result = useMemo(() => {
    try {
      const rows = lines.map(l => {
        const qty = Number(l.quantity);
        if (!/^\d+$/.test(l.quantity) || qty < 1 || qty > 100000) throw new Error("Quantities must be positive whole numbers.");
        if (l.service === "Custom" && !l.label.trim()) throw new Error("Name the custom service.");
        return { label: l.service === "Custom" ? l.label.trim() : l.service, qty, amount: qty * paise(l.rate) };
      });
      const subtotal = rows.reduce((n, r) => n + r.amount, 0), charges = paise(extra || "0"), less = paise(discount || "0");
      if (less > subtotal + charges) throw new Error("Discount exceeds the receipt total.");
      if (!Number.isSafeInteger(subtotal + charges)) throw new Error("Receipt total is too large.");
      return { rows, subtotal, charges, less, total: subtotal + charges - less, error: "" };
    } catch (e) { return { rows: [], subtotal: 0, charges: 0, less: 0, total: 0, error: e instanceof Error ? e.message : "Check the receipt." }; }
  }, [lines, extra, discount]);
  function update(id: number, patch: Partial<Line>) { setLines(v => v.map(l => l.id === id ? { ...l, ...patch } : l)); }
  function save() {
    try {
      const next = { ...rates };
      for (const l of lines) if (l.service !== "Custom" && l.rate) { paise(l.rate); next[l.service] = l.rate; }
      localStorage.setItem(key, JSON.stringify(next)); setRates(next); setNotice("Service rates saved locally.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Unable to save rates."); }
  }
  function input() {
    const text = ["Deskplix · Estimated service receipt", ...result.rows.map(r => r.label + " × " + r.qty + " — " + money(r.amount)),
      "Subtotal: " + money(result.subtotal), "Extra charges: " + money(result.charges), "Discount: " + money(result.less),
      "Total: " + money(result.total), "Estimate only. Confirm actual charges with the shop."].join("\n");
    return [{ name: "service-receipt.txt", blob: new Blob([text], { type: "text/plain" }) }];
  }
  async function pdf() {
    try {
      const { loadPrintSession, printPdf, defaultPrintSettings } = await import("@/lib/universal-print");
      const session = await loadPrintSession(input());
      try { downloadBlob(await printPdf(session.pages, { ...defaultPrintSettings, scale: "Actual size", margins: "None" }), "service-receipt.pdf"); }
      finally { session.dispose(); }
      setNotice("Receipt PDF downloaded.");
    } catch { setNotice("Unable to export the receipt."); }
  }
  return <section className="studio-section"><h3>Service billing &amp; receipt</h3>
    <p>Enter rates for printing, photocopying, scanning, photos and lamination.</p>
    {lines.map(l => <div className="studio-rate" key={l.id}><div className="studio-fields">
      <label className="field-label">Service<select value={l.service} onChange={e => {
        const service = e.target.value as Service; update(l.id, { service, rate: rates[service] ?? "" });
      }}>{services.map(s => <option key={s}>{s}</option>)}</select></label>
      {l.service === "Custom" && <label className="field-label">Service name<input value={l.label} maxLength={80} onChange={e => update(l.id, { label: e.target.value })}/></label>}
      <label className="field-label">Quantity<input type="number" min="1" step="1" value={l.quantity} onChange={e => update(l.id, { quantity: e.target.value })}/></label>
      <label className="field-label">Rate (INR)<input type="number" min="0" step=".01" value={l.rate} onChange={e => update(l.id, { rate: e.target.value })}/></label>
    </div><button className="plain-button" disabled={lines.length === 1} onClick={() => setLines(v => v.filter(x => x.id !== l.id))}>Remove line</button></div>)}
    <div className="studio-actions"><button className="plain-button" onClick={() => {
      setLines(v => [...v, { id: serial, service: "Printing", label: "", quantity: "1", rate: rates.Printing ?? "" }]); setSerial(n => n + 1);
    }}>Add service</button><button className="plain-button" onClick={save}>Save service rates</button></div>
    <div className="studio-fields">
      <label className="field-label">Extra charges (INR)<input type="number" min="0" step=".01" placeholder="0.00" value={extra} onChange={e => setExtra(e.target.value)}/></label>
      <label className="field-label">Discount (INR)<input type="number" min="0" step=".01" placeholder="0.00" value={discount} onChange={e => setDiscount(e.target.value)}/></label>
    </div>
    {result.error ? <p role="alert">{result.error}</p> : <><table className="studio-bill"><tbody>
      {result.rows.map((r, i) => <tr key={i}><th>{r.label} × {r.qty}</th><td className="mono">{money(r.amount)}</td></tr>)}
      {[["Subtotal", result.subtotal], ["Extra charges", result.charges], ["Discount", result.less], ["Estimated total", result.total]].map(([label, n]) =>
        <tr key={label}><th>{label}</th><td className="mono">{money(Number(n))}</td></tr>)}
    </tbody></table><div className="studio-actions"><PrintStudioButton getInputs={input} settings={{ scale: "Actual size", margins: "None" }}>Print receipt</PrintStudioButton>
      <button className="primary-action" onClick={pdf}>Download receipt PDF</button></div></>}
    <button className="plain-button" onClick={() => { setLines([{ id: serial, service: "Printing", label: "", quantity: "1", rate: rates.Printing ?? "" }]); setSerial(n => n + 1); setDiscount("0"); setExtra("0"); setNotice("Receipt cleared."); }}>Reset receipt</button>
    {notice && <p role="status">{notice}</p>}
  </section>;
}
