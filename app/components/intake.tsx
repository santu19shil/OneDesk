"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload, ArrowRight } from "lucide-react";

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

  function openFiles(files: FileList | File[]) {
    if (files.length !== 1) { setError("Choose one file to open a utility."); return; }
    const file = files[0];
    const pdf = /\.pdf$/i.test(file.name);
    const image = /\.(jpe?g|png)$/i.test(file.name);
    if (!pdf && !image) { setError("Choose a PDF, JPG or PNG file."); return; }
    if (image && file.size > 10 * 1024 * 1024) { setError("Images must be 10 MB or smaller."); return; }
    if (!file.size) { setError("This file is empty."); return; }
    setError("");
    queue(file);
    router.push(pdf ? "/pdf-tools?tool=merge" : "/photo-signature?tool=passport");
  }

  return <aside className="intake-panel" aria-labelledby="intake-title">
    <h2 id="intake-title">Quick Launch / Direct File Intake</h2>
    <div className="intake-drop" data-dragging={dragging}
      onDragOver={event => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={event => { event.preventDefault(); setDragging(false); openFiles(event.dataTransfer.files); }}>
      <Upload aria-hidden="true"/>
      <p>Drop a PDF, JPG or PNG here</p>
      <label className="intake-select">Select file
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={event => { if (event.target.files?.length) openFiles(event.target.files); event.target.value = ""; }}/>
      </label>
      <span className="intake-note">Processed in your browser</span>
    </div>
    {error && <p className="intake-error" role="alert">{error}</p>}
    <div className="spec-links" aria-label="Quick utility links">
      <Link href="/photo-signature?tool=passport&amp;presets=1"><span>UPSC / SSC Photo &amp; Signature</span><ArrowRight aria-hidden="true"/></Link>
      <Link href="/pdf-tools?tool=merge"><span>PDF Merge &amp; Compress</span><ArrowRight aria-hidden="true"/></Link>
      <Link href="/scholarships"><span>Scholarship Search</span><ArrowRight aria-hidden="true"/></Link>
    </div>
  </aside>;
}
