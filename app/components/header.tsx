"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { ToolSearch } from "./tool-search";
import { QRButton } from "./qr-dialog";

const links = [
  ["/pdf-tools", "PDF Tools"], ["/photo-signature", "Photo & Signature"],
  ["/documents", "Documents"], ["/calculators", "Calculators"],
] as const;
type TextSize = "small" | "normal" | "large";

export function Header() {
  const pathname = usePathname();
  const [size, setSize] = useState<TextSize>("normal");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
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
    <div className="portal-width directory-header-inner" data-menu-open={menuOpen}
      onKeyDown={event => {
        if (event.key === "Escape" && menuOpen) { setMenuOpen(false); menuButton.current?.focus(); }
      }}>
      <Link href="/" className="directory-brand" aria-label="OneDesk home"><span className="brand-mark" aria-hidden="true"><i/><i/><i/><i/></span>OneDesk</Link>
      <button ref={menuButton} className="directory-menu-toggle" type="button" aria-expanded={menuOpen}
        aria-controls="directory-main-nav" aria-label={menuOpen ? "Close menu" : "Open menu"}
        onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button>
      <nav id="directory-main-nav" className="directory-nav" aria-label="Main navigation">
        {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setMenuOpen(false)}>{label}</Link>)}
      </nav>
      <div className="directory-controls">
        <button className="directory-search" aria-label="Search tools (Ctrl+K)" onClick={() => { previous.current = document.activeElement as HTMLElement; setSearchOpen(true); }}><Search size={16}/><span className="search-label">Search tools</span><kbd>Ctrl+K</kbd></button>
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
