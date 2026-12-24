"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, Menu, X } from "lucide-react";
import { BrandMark } from "./brand";
import { ToolSearch } from "./tool-search";

export function Header() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault(); setMenuOpen(false); setSearchOpen(true);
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
  const closeSearch = () => { setSearchOpen(false); trigger.current?.focus(); };
  return <header className="site-header">
    <div className="header-inner">
      <Link href="/" className="brand" aria-label="OneDesk home" onClick={() => setMenuOpen(false)}><BrandMark/><span>OneDesk</span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Workspace</Link>
        <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
      </nav>
      <div className="header-actions">
        <button ref={trigger} className="search-trigger" onClick={() => { setMenuOpen(false); setSearchOpen(true); }} aria-label="Search tools">
          <Search aria-hidden="true"/><span>Search tools</span><kbd>Ctrl / Cmd + K</kbd>
        </button>
        <button className="menu-trigger" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
        </button>
      </div>
    </div>
    <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" hidden={!menuOpen}>
      {[["/", "Workspace"], ["/about", "About"], ["/privacy", "Privacy"]].map(([href, label]) =>
        <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
    </nav>
    <dialog ref={dialog} className="search-dialog" aria-label="Search tools" onClose={closeSearch}
      onClick={event => { if (event.target === dialog.current) closeSearch(); }}>
      <div className="dialog-header"><strong>Search tools</strong><button className="icon-button" aria-label="Close search" onClick={closeSearch}><X/></button></div>
      {searchOpen && <ToolSearch onNavigate={closeSearch}/>}
      <p className="dialog-hint">Use the arrow keys to select a result.</p>
    </dialog>
  </header>;
}
