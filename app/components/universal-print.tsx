"use client";

import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { PrintInput, PrintSettings } from "@/lib/universal-print";

const Studio = lazy(() => import("./universal-print-studio"));
type Request = { inputs: PrintInput[]; settings?: Partial<PrintSettings>; key: number };
type OpenPrint = (inputs: PrintInput[], settings?: Partial<PrintSettings>) => void;
const Context = createContext<OpenPrint | null>(null);
export function useUniversalPrint() {
  const open = useContext(Context);
  if (!open) throw new Error("Universal print provider is required.");
  return open;
}
export function UniversalPrintProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const dialog = useRef<HTMLDialogElement>(null), previous = useRef<HTMLElement | null>(null), serial = useRef(0);
  const open = useCallback<OpenPrint>((inputs, settings) => {
    previous.current = document.activeElement as HTMLElement;
    setRequest({ inputs, settings, key: ++serial.current });
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (request && el && !el.open) el.showModal();
    if (!request && el?.open) el.close();
  }, [request]);
  return <Context.Provider value={open}>{children}
    <dialog ref={dialog} className="portal-dialog print-dialog" aria-label="Universal Print Studio"
      onClose={() => { setRequest(null); previous.current?.focus(); }}
      onClick={e => { if (e.target === dialog.current) setRequest(null); }}>
      {request && <><div className="modal-heading"><h2>Universal Print Studio</h2><button className="plain-button" onClick={() => setRequest(null)}>Close</button></div>
        <Suspense fallback={<p role="status">Loading print studio…</p>}><Studio key={request.key} inputs={request.inputs} initial={request.settings}/></Suspense></>}
    </dialog>
  </Context.Provider>;
}
export function PrintStudioButton({ getInputs, settings, children = "Open Print Studio" }: {
  getInputs: () => PrintInput[] | Promise<PrintInput[]>; settings?: Partial<PrintSettings>; children?: React.ReactNode;
}) {
  const open = useUniversalPrint(), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  return <><button className="plain-button" type="button" disabled={busy} onClick={async () => {
    setBusy(true); setError("");
    try { const inputs = await getInputs(); if (!inputs.length) throw new Error("Add a document first."); open(inputs, settings); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to prepare print content."); }
    finally { setBusy(false); }
  }}>{busy ? "Preparing…" : children}</button>{error && <span role="alert">{error}</span>}</>;
}
