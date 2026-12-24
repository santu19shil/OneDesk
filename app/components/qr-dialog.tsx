"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { X } from "lucide-react";
import { downloadBlob } from "@/lib/download";
import { notify } from "@/lib/feedback";

const QRContext = createContext<() => void>(() => {});
export const useQR = () => useContext(QRContext);
type Tab = "url" | "text" | "upi";

export function QRProvider({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const show = useCallback(() => { previous.current = document.activeElement as HTMLElement; setOpen(true); }, []);
  useEffect(() => {
    const el = dialog.current;
    if (open && el && !el.open) el.showModal();
    if (!open && el?.open) el.close();
  }, [open]);
  return <QRContext.Provider value={show}>
    {children}
    {open && (
      <dialog ref={dialog} className="portal-dialog" aria-label="QR Generator" aria-modal="true"
        onClose={() => { setOpen(false); previous.current?.focus(); }}
        onClick={e => { if (e.target === dialog.current) setOpen(false); }}>
        <div className="modal-heading"><h2>QR Generator</h2><button className="plain-button" aria-label="Close QR Generator" onClick={() => setOpen(false)}><X size={18}/></button></div>
        <QRGenerator/>
      </dialog>
    )}
  </QRContext.Provider>;
}

export function QRGenerator() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tab, setTab] = useState<Tab>("url");
  const [values, setValues] = useState({ url: "", text: "", payee: "", name: "" });
  const [size, setSize] = useState(512);
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [status, setStatus] = useState("");
  const [ready, setReady] = useState(false);
  let content = tab === "url" ? values.url.trim() : tab === "text" ? values.text.trim() :
    values.payee.trim() && values.name.trim() ? "upi://pay?pa=" + encodeURIComponent(values.payee.trim()) + "&pn=" + encodeURIComponent(values.name.trim()) : "";
  if (tab === "url" && content) {
    try { const url = new URL(content); if (!["https:", "http:"].includes(url.protocol)) content = ""; }
    catch { content = ""; }
  }
  useEffect(() => {
    if (!content) return;
    let cancelled = false;
    const target = document.createElement("canvas");
    QRCode.toCanvas(target, content, { width: size, margin: 4, errorCorrectionLevel: level }).then(() => {
      if (cancelled || !canvas.current) return;
      canvas.current.width = target.width; canvas.current.height = target.height;
      canvas.current.getContext("2d")?.drawImage(target, 0, 0);
      setReady(true);
    }).catch(() => { if (!cancelled) { setReady(false); setStatus("Unable to encode this content."); } });
    return () => { cancelled = true; };
  }, [content, size, level]);
  function update(key: keyof typeof values, value: string) { setReady(false); setStatus(""); setValues(v => ({ ...v, [key]: value })); }
  function changeTab(next: Tab) { setReady(false); setStatus(""); setTab(next); }
  async function exportQR(kind: "png" | "svg" | "copy") {
    if (!ready || !content) return;
    try {
      if (kind === "svg") {
        const svg = await QRCode.toString(content, { type: "svg", width: size, margin: 4, errorCorrectionLevel: level });
        downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "qr-code.svg");
      } else {
        const target = canvas.current;
        if (!target) throw new Error("Preview unavailable.");
        const blob = await new Promise<Blob>((resolve, reject) => target.toBlob(b => b ? resolve(b) : reject(new Error("Export failed")), "image/png"));
        if (kind === "copy") await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        else downloadBlob(blob, "qr-code.png");
      }
      const message = kind === "copy" ? "QR image copied." : "QR " + kind.toUpperCase() + " downloaded.";
      setStatus(message); notify(message);
    } catch { setStatus("Export unavailable. Try downloading the PNG or SVG."); }
  }
  return <div className="qr-generator">
    <div className="qr-tabs" role="group" aria-label="QR content type">
      {([["url", "Website URL"], ["text", "Plain Text"], ["upi", "UPI Payment"]] as const).map(([id, label]) =>
        <button key={id} className="plain-button" aria-pressed={tab === id} onClick={() => changeTab(id)}>{label}</button>)}
    </div>
    {tab === "url" && <label className="field-label">Website URL<input type="url" placeholder="https://your-site.org" value={values.url} onChange={e => update("url", e.target.value)}/></label>}
    {tab === "text" && <label className="field-label">Plain text<textarea value={values.text} onChange={e => update("text", e.target.value)}/></label>}
    {tab === "upi" && <><label className="field-label">UPI ID<input value={values.payee} placeholder="name@bank" onChange={e => update("payee", e.target.value)}/></label>
      <label className="field-label">Payee name<input value={values.name} onChange={e => update("name", e.target.value)}/></label></>}
    <label className="field-label">Image size<select value={size} onChange={e => { setReady(false); setSize(Number(e.target.value)); }}>
      {[256, 512, 1024].map(n => <option key={n} value={n}>{n}px</option>)}</select></label>
    <label className="field-label">Error correction<select value={level} onChange={e => { setReady(false); setLevel(e.target.value as typeof level); }}>
      {(["L", "M", "Q", "H"] as const).map(n => <option key={n}>{n}</option>)}</select></label>
    <div className="qr-preview">{content ? <canvas ref={canvas} aria-label="QR code preview" role="img" hidden={!ready}/> : <p>Enter valid content to preview the code.</p>}</div>
    <div className="button-row"><button className="primary-action" disabled={!ready} onClick={() => exportQR("png")}>Download PNG</button>
      <button className="plain-button" disabled={!ready} onClick={() => exportQR("svg")}>Download SVG</button>
      <button className="plain-button" disabled={!ready} onClick={() => exportQR("copy")}>Copy Image</button></div>
    {status && <p role="status">{status}</p>}
  </div>;
}
export function QRButton({ label = "QR Generator" }: { label?: string }) {
  const open = useQR();
  return <button className="plain-button" onClick={open}>{label}</button>;
}
