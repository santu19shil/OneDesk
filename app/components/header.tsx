"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { ToolSearch } from "./tool-search";
import { QRButton } from "./qr-dialog";

const links = [
  ["/pdf-tools", "PDF Tools"], ["/photo-signature", "Photo & Signature"],
  ["/scholarships", "Scholarships"], ["/jobs-exams", "Jobs & Exams"],
  ["/documents", "Documents"], ["/calculators", "Calculators"],
] as const;
type TextSize = "small" | "normal" | "large";

export function Header() {
  const [size, setSize] = useState<TextSize>("normal");
  const [online, setOnline] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    try {
      const saved = localStorage.getItem("onedesk.text-size");
      if (saved === "small" || saved === "large") {
        document.documentElement.dataset.textSize = saved;
        // Restore the browser's saved preference after hydration.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSize(saved);
      }
    } catch { /* Storage is optional. */ }
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!document.querySelector("dialog[open]")) {
          previous.current = document.activeElement as HTMLElement;
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (searchOpen && el && !el.open) { el.showModal(); el.querySelector("input")?.focus(); }
    if (!searchOpen && el?.open) el.close();
  }, [searchOpen]);

  function changeSize(next: TextSize) {
    setSize(next);
    document.documentElement.dataset.textSize = next;
    try { localStorage.setItem("onedesk.text-size", next); } catch { /* Session only. */ }
  }

  return <header className="portal-header directory-header">
    <div className="portal-width directory-header-inner">
      <Link href="/" className="directory-brand" aria-label="OneDesk home"><span className="brand-mark" aria-hidden="true"><i/><i/><i/><i/></span>OneDesk</Link>
      <nav className="directory-nav" aria-label="Main navigation">
        {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <div className="directory-controls">
        <span className="engine-pill" role="status"><span className={"status-dot " + (online ? "ready-dot" : "offline-dot")}/><span>{online ? "Local Engine Ready" : "Offline Mode"} <span className="mono">· 0 B Uploaded</span><small>All files stay in your browser</small></span></span>
        <button className="directory-search" aria-label="Search tools (Ctrl+K)" onClick={() => { previous.current = document.activeElement as HTMLElement; setSearchOpen(true); }}><Search size={16}/><kbd>Ctrl+K</kbd></button>
        <QRButton/>
        <div className="size-controls" role="group" aria-label="Text size">
          {([["small", "A-"], ["normal", "A"], ["large", "A+"]] as const).map(([id, label]) =>
            <button key={id} aria-label={id + " text size"} aria-pressed={size === id} onClick={() => changeSize(id)}>{label}</button>)}
        </div>
      </div>
    </div>
    <dialog ref={dialog} className="portal-dialog search-modal" aria-label="Search tools" aria-modal="true"
      onClose={() => { setSearchOpen(false); previous.current?.focus(); }}
      onClick={e => { if (e.target === dialog.current) setSearchOpen(false); }}>
      <div className="modal-heading"><h2>Search tools</h2><button className="plain-button" aria-label="Close search" onClick={() => setSearchOpen(false)}><X size={18}/></button></div>
      {searchOpen && <ToolSearch onNavigate={() => setSearchOpen(false)} showAll/>}
      <p className="palette-hint"><kbd>↑</kbd> <kbd>↓</kbd> Select · <kbd>Enter</kbd> Open · <kbd>Esc</kbd> Close</p>
    </dialog>
  </header>;
}
