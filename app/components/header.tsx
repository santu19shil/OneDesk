"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { ToolSearch } from "./tool-search";
import { QRButton } from "./qr-dialog";

type TextSize = "small" | "normal" | "large";
export function Header() {
  const [size, setSize] = useState<TextSize>("normal");
  const [ready, setReady] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    // The local engine becomes available after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
    try {
      const saved = localStorage.getItem("onedesk.text-size");
      if (saved === "small" || saved === "large") {
        document.documentElement.dataset.textSize = saved;
        setSize(saved);
      }
    } catch { /* Storage is optional. */ }
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!document.querySelector("dialog[open]")) {
          previous.current = document.activeElement as HTMLElement;
          setSearchOpen(true);
        }
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (searchOpen && el && !el.open) { el.showModal(); el.querySelector("input")?.focus(); }
    if (!searchOpen && el?.open) el.close();
  }, [searchOpen]);
  function changeSize(next: TextSize) {
    setSize(next); document.documentElement.dataset.textSize = next;
    try { localStorage.setItem("onedesk.text-size", next); } catch { /* Session only. */ }
  }
  return <header className="portal-header">
    <div className="status-strip"><div className="portal-width status-inner">
      <span className="engine-status" role="status"><span className="status-dot" aria-hidden="true"/> Client-Side Engine: {ready ? "Ready" : "Initializing"} <span className="mono">· 0 KB Server Uploads</span></span>
      <nav aria-label="Quick jumps"><Link href="/#exam-presets">Exam Presets</Link><Link href="/#architecture">Architecture &amp; Privacy</Link><Link className="mono" href="/about">v1.2</Link></nav>
    </div></div>
    <div className="portal-width portal-header-inner">
      <Link href="/" className="portal-brand"><span>OneDesk</span><small>Digital Utility Portal</small></Link>
      <div className="portal-header-controls">
        <button className="search-trigger" onClick={() => { previous.current = document.activeElement as HTMLElement; setSearchOpen(true); }}>
          <Search size={18} aria-hidden="true"/><span>Search tools or presets...</span><kbd>Ctrl+K</kbd>
        </button>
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
      <div className="modal-heading"><h2>Command palette</h2><button className="plain-button" aria-label="Close search" onClick={() => setSearchOpen(false)}><X size={18}/></button></div>
      {searchOpen && <ToolSearch onNavigate={() => setSearchOpen(false)} showAll/>}
      <p className="palette-hint"><kbd>↑</kbd> <kbd>↓</kbd> Select · <kbd>Enter</kbd> Open · <kbd>Esc</kbd> Close</p>
    </dialog>
  </header>;
}