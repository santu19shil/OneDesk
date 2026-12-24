"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, Menu, X } from "lucide-react";
import { BrandMark } from "./brand";
import { ToolSearch } from "./tool-search";

const navigation = [
  ["/#tools", "All Services"],
  ["/#services-documents", "Document & Photo"],
  ["/#services-education", "Scholarships & Jobs"],
  ["/calculators", "Calculators"],
  ["/about", "About"],
] as const;
type TextSize = "small" | "normal" | "large";

export function Header() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [textSize, setTextSize] = useState<TextSize>("normal");
  const dialog = useRef<HTMLDialogElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("onedesk.text-size"); } catch { /* Storage may be disabled. */ }
    if (saved === "small" || saved === "large") {
      document.documentElement.dataset.textSize = saved;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTextSize(saved);
    }
  }, []);
  function changeSize(size: TextSize) {
    setTextSize(size);
    document.documentElement.dataset.textSize = size;
    try { localStorage.setItem("onedesk.text-size", size); } catch { /* Keep the current session preference. */ }
  }
  function openSearch() {
    previousFocus.current = document.activeElement as HTMLElement;
    setMenuOpen(false);
    setSearchOpen(true);
  }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!dialog.current?.open) {
          previousFocus.current = document.activeElement as HTMLElement;
          setMenuOpen(false); setSearchOpen(true);
        }
      }
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (searchOpen && el && !el.open) { el.showModal(); el.querySelector("input")?.focus(); }
    if (!searchOpen && el?.open) el.close();
  }, [searchOpen]);
  function closeSearch() {
    setSearchOpen(false);
    previousFocus.current?.focus();
  }

  return <header className="site-header">
    <div className="compliance-strip">
      <div className="shell-width compliance-inner">
        <span>Official Browser-Based Utility Portal <span aria-hidden="true">&bull;</span> 100% Local Processing (No Files Uploaded to Any Server)</span>
        <div className="compliance-controls">
          <div className="text-size" role="group" aria-label="Text size">
            {([["small", "A-"], ["normal", "A"], ["large", "A+"]] as const).map(([size, label]) =>
              <button key={size} aria-label={size + " text size"} aria-pressed={textSize === size} onClick={() => changeSize(size)}>{label}</button>)}
          </div>
          <button className="shortcut-button" onClick={openSearch} aria-label="Open search with Control or Command K">Ctrl+K</button>
        </div>
      </div>
    </div>
    <div className="shell-width header-inner">
      <Link href="/" className="brand" aria-label="OneDesk home" onClick={() => setMenuOpen(false)}>
        <BrandMark/><span className="brand-copy"><strong>OneDesk</strong><small>Digital Utility &amp; Document Portal</small></span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {navigation.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
      </nav>
      <div className="header-search"><ToolSearch compact/></div>
      <button className="mobile-search icon-button" onClick={openSearch} aria-label="Search tools"><Search aria-hidden="true"/></button>
      <button className="menu-trigger icon-button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
      </button>
    </div>
    <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" hidden={!menuOpen}>
      {navigation.map(([href, label]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
    </nav>
    <dialog ref={dialog} className="search-dialog" aria-label="Search tools" onClose={closeSearch}
      onClick={event => { if (event.target === dialog.current) closeSearch(); }}>
      <div className="dialog-header"><strong>Search tools</strong><button className="icon-button" aria-label="Close search" onClick={closeSearch}><X/></button></div>
      {searchOpen && <ToolSearch onNavigate={closeSearch}/>}
      <p className="dialog-hint">Use the arrow keys to select a result.</p>
    </dialog>
  </header>;
}
