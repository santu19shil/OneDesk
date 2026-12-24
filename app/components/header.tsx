"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ToolSearch } from "./tool-search";
import { QRButton } from "./qr-dialog";

type TextSize = "small" | "normal" | "large";

export function Header() {
  const [size, setSize] = useState<TextSize>("normal");
  const [searchOpen, setSearchOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("onedesk.text-size");
      if (saved === "small" || saved === "large") {
        document.documentElement.dataset.textSize = saved;
        // eslint-disable-next-line react-hooks/set-state-in-effect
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
    <div className="portal-header-inner">
      <Link href="/" className="portal-brand"><span>OneDesk</span><small>Browser-Based Document &amp; Exam Utilities</small></Link>
      <div className="portal-header-controls">
        <div className="header-search-control"><ToolSearch compact/>
          <button className="shortcut-control" aria-label="Open tool search" onClick={() => { previous.current = document.activeElement as HTMLElement; setSearchOpen(true); }}><kbd>Ctrl+K</kbd></button>
        </div>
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
      <div className="modal-heading"><h2>Search tools</h2><button className="plain-button" onClick={() => setSearchOpen(false)}>Close</button></div>
      {searchOpen && <ToolSearch onNavigate={() => setSearchOpen(false)}/>}
    </dialog>
  </header>;
}
