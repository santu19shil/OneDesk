"use client";

import { useState } from "react";
import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import { PrintStudioButton } from "@/components/universal-print";
import { downloadBlob } from "@/lib/download";
import { zipPhotos } from "@/lib/photo-workflows";
import { WorkspaceLinks } from "@/components/workspace-links";

const scripts = { ASCII: 0x30, Devanagari: 0x966, Bengali: 0x9e6, Gujarati: 0xae6, Gurmukhi: 0xa66, Odia: 0xb66,
  Tamil: 0xbe6, Telugu: 0xc66, Kannada: 0xce6, Malayalam: 0xd66 } as const;
type Script = keyof typeof scripts;
function convertDigits(text: string, target: Script) {
  const bases = Object.values(scripts);
  return Array.from(text, ch => {
    const cp = ch.codePointAt(0)!;
    const base = bases.find(b => cp >= b && cp < b + 10);
    return base === undefined ? ch : String.fromCodePoint(scripts[target] + cp - base);
  }).join("");
}
export default function TextFilesPage() {
  const [tab, setTab] = useState<"Text" | "Checklist" | "Rename">("Text");
  const [text, setText] = useState(""), [cleanSpaces, setCleanSpaces] = useState(true), [normalize, setNormalize] = useState(true);
  const [script, setScript] = useState<Script>("ASCII"), [items, setItems] = useState<{ id: number; text: string; checked: boolean }[]>([]);
  const [entry, setEntry] = useState(""), [files, setFiles] = useState<File[]>([]), [prefix, setPrefix] = useState("document"), [start, setStart] = useState("1");
  const [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  const serial = useState(() => ({ value: 0 }))[0];
  let cleaned = normalize ? text.normalize("NFC") : text;
  if (cleanSpaces) cleaned = cleaned.split(/\r?\n/).map(s => s.replace(/[ \t]+/g, " ").trim()).join("\n").replace(/\n{3,}/g, "\n\n");
  cleaned = convertDigits(cleaned, script);
  const words = typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter("hi", { granularity: "word" }).segment(cleaned)).filter(x => x.isWordLike).length : cleaned.trim().split(/\s+/).filter(Boolean).length;
  const checklist = ["Document checklist", ...items.map(i => (i.checked ? "[x] " : "[ ] ") + i.text)].join("\n");
  const input = () => [{ name: "checklist.txt", blob: new Blob([checklist], { type: "text/plain" }) }];
  function addItem() { if (entry.trim()) { setItems(v => [...v, { id: ++serial.value, text: entry.trim(), checked: false }]); setEntry(""); } }
  const validStart = Number.isSafeInteger(Number(start)) && Number(start) >= 0;
  const names = files.map((f, i) => {
    const ext = /\.[^.]+$/.exec(f.name)?.[0] ?? "";
    const safe = prefix.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/^\.+/, "_") || "file";
    return safe + "-" + (Number(start) + i) + ext;
  });
  async function rename() {
    if (!files.length || !validStart) { setMessage("Choose files and a valid starting number."); return; }
    if (files.reduce((n, f) => n + f.size, 0) > 100 * 1024 * 1024) { setMessage("Limit ZIP jobs to 100 MB."); return; }
    setBusy(true);
    try { downloadBlob(await zipPhotos(files.map((blob, i) => ({ name: names[i], blob }))), "renamed-files.zip"); setMessage("ZIP downloaded. Original files are unchanged."); }
    catch { setMessage("Unable to create the ZIP."); } finally { setBusy(false); }
  }
  return <ToolFrame className="studio-tool"><ToolTitle>File &amp; Text Utilities</ToolTitle>
    <WorkspaceLinks group="documents" current="File & Text Utilities"/>
    <div className="studio-actions" role="group" aria-label="Utility type">{(["Text", "Checklist", "Rename"] as const).map(t =>
      <button key={t} className="plain-button" aria-pressed={tab === t} onClick={() => { setTab(t); setMessage(""); }}>{t}</button>)}</div>
    {tab === "Text" && <section className="studio-section"><h3>Text cleanup &amp; counter</h3>
      <label className="field-label">Input text<textarea rows={9} value={text} onChange={e => setText(e.target.value)}/></label>
      <div className="studio-actions"><label className="check-label"><input type="checkbox" checked={cleanSpaces} onChange={e => setCleanSpaces(e.target.checked)}/> Clean whitespace</label>
        <label className="check-label"><input type="checkbox" checked={normalize} onChange={e => setNormalize(e.target.checked)}/> Unicode NFC normalization</label></div>
      <label className="field-label">Number script<select value={script} onChange={e => setScript(e.target.value as Script)}>
        {Object.keys(scripts).map(s => <option key={s}>{s}</option>)}</select></label>
      <p className="mono">{words} words · {Array.from(cleaned).length} Unicode characters</p>
      <label className="field-label">Result<textarea rows={7} readOnly value={cleaned}/></label>
      <button className="plain-button" disabled={!cleaned} onClick={() => downloadBlob(new Blob([cleaned], { type: "text/plain" }), "cleaned.txt")}>Download text</button>
    </section>}
    {tab === "Checklist" && <section className="studio-section"><h3>Document checklist</h3>
      <label className="field-label">Document name<input value={entry} onChange={e => setEntry(e.target.value)} onKeyDown={e => { if (e.key === "Enter") addItem(); }}/></label>
      <button className="plain-button" onClick={addItem} disabled={!entry.trim()}>Add document</button>
      {items.map(i => <div className="studio-actions" key={i.id}><label className="check-label"><input type="checkbox" checked={i.checked}
        onChange={e => setItems(v => v.map(x => x.id === i.id ? { ...x, checked: e.target.checked } : x))}/>{i.text}</label>
        <button className="plain-button" onClick={() => setItems(v => v.filter(x => x.id !== i.id))}>Remove</button></div>)}
      {items.length > 0 && <div className="studio-actions"><PrintStudioButton getInputs={input} settings={{ scale: "Actual size", margins: "None" }}>Print checklist</PrintStudioButton>
        <button className="plain-button" onClick={() => downloadBlob(input()[0].blob, "checklist.txt")}>Download text</button></div>}
    </section>}
    {tab === "Rename" && <section className="studio-section"><h3>Bulk file renaming</h3>
      <label className="field-label">Choose files<input type="file" multiple disabled={busy} onChange={e => setFiles(Array.from(e.target.files ?? []))}/></label>
      <div className="studio-fields"><label className="field-label">Filename prefix<input value={prefix} maxLength={80} onChange={e => setPrefix(e.target.value)}/></label>
        <label className="field-label">Start number<input type="number" min="0" step="1" value={start} onChange={e => setStart(e.target.value)}/></label></div>
      <ul className="file-list">{files.map((f, i) => <li key={i}>{f.name} → {names[i]}</li>)}</ul>
      <button className="primary-action" disabled={busy || !files.length || !validStart} onClick={rename}>{busy ? "Preparing…" : "Download renamed ZIP"}</button>
      <p>Original files stay unchanged. The ZIP contains the renamed copies.</p>
    </section>}
    {message && <p role="status">{message}</p>}
  </ToolFrame>;
}
