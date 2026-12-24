"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Intake = { file: File | null; queue: (file: File) => void; clear: () => void };
const IntakeContext = createContext<Intake | null>(null);
export function IntakeProvider({ children }: { children: React.ReactNode }) {
  const [file, setFile] = useState<File | null>(null);
  const clear = useCallback(() => setFile(null), []);
  return <IntakeContext.Provider value={{ file, queue: setFile, clear }}>{children}</IntakeContext.Provider>;
}
export function useIntake() {
  const context = useContext(IntakeContext);
  if (!context) throw new Error("IntakeProvider is required.");
  return context;
}
export function FileIntake() {
  const { queue } = useIntake();
  const router = useRouter();
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  function openFiles(files: FileList) {
    if (files.length !== 1) { setError("Choose one file to open a utility."); return; }
    const file = files[0];
    const pdf = /\.pdf$/i.test(file.name);
    const image = /\.(jpe?g|png)$/i.test(file.name);
    if (!pdf && !image) { setError("Choose a PDF, JPG or PNG file."); return; }
    if (image && file.size > 10 * 1024 * 1024) { setError("Images must be 10 MB or smaller."); return; }
    if (!file.size) { setError("This file is empty."); return; }
    setError(""); queue(file);
    router.push(pdf ? "/pdf-tools?tool=compress" : "/photo-signature?tool=passport");
  }
  return <aside className="intake-panel" aria-labelledby="intake-title">
    <h2 id="intake-title">Quick File Intake</h2>
    <div className="intake-drop" data-dragging={dragging}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); openFiles(e.dataTransfer.files); }}>
      <p>Drop PDF, JPG or PNG</p>
      <label className="intake-select">Select file
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={e => { if (e.target.files?.length) openFiles(e.target.files); e.target.value = ""; }}/>
      </label>
      <small>100% local browser processing</small>
    </div>
    {error && <p role="alert" className="error-text">{error}</p>}
    <h3>Exam Presets</h3>
    <nav className="preset-links" aria-label="Exam presets">
      <Link href="/photo-signature?tool=passport&target=50&stamp=1">UPSC / SSC Photo <span className="mono">20–50 KB</span></Link>
      <Link href="/photo-signature?tool=signature&target=20">Signature <span className="mono">10–20 KB</span></Link>
      <Link href="/pdf-tools?tool=compress&target=200">PDF Compress <span className="mono">&lt; 200 KB</span></Link>
      <Link href="/calculators?tool=exam-age#exam-age">Cut-Off Age Calculator</Link>
    </nav>
    <small>Starting targets are editable. Check the current exam notice.</small>
  </aside>;
}
