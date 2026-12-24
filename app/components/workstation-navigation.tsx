"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { tools } from "./tool-catalog";
import { useQR } from "./qr-dialog";

type Pane = { href: string; revision: number };
type Navigation = {
  active: string; panes: Record<string, Pane>; recent: string[];
  openTool: (href: string, scroll?: boolean) => void;
};
const Context = createContext<Navigation | null>(null);
export function useWorkstation() {
  const context = useContext(Context);
  if (!context) throw new Error("Workstation provider is required.");
  return context;
}
function toolPath(href: string) {
  try { return new URL(href, "https://onedesk.invalid").pathname; } catch { return ""; }
}
export function WorkstationProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const openQR = useQR();
  const [active, setActive] = useState("/pdf-tools");
  const [panes, setPanes] = useState<Record<string, Pane>>({
    "/pdf-tools": { href: "/pdf-tools", revision: 0 },
    "/photo-signature": { href: "/photo-signature", revision: 0 },
    "/document-scanner": { href: "/document-scanner", revision: 0 },
    "/calculators": { href: "/calculators", revision: 0 },
    "/documents": { href: "/documents", revision: 0 },
    "/qr": { href: "/qr", revision: 0 },
    "/about": { href: "/about", revision: 0 },
    "/privacy": { href: "/privacy", revision: 0 },
    "/terms": { href: "/terms", revision: 0 },
  });
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("onedesk.recent-tools") || "[]");
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRecent(saved.filter((p): p is string => typeof p === "string" && tools.some(t => t.href === p)).slice(0, 5));
      }
    } catch { /* Storage is optional. */ }
  }, []);
  const openTool = useCallback((href: string, scroll = true) => {
    const path = toolPath(href);
    if (!tools.some(t => t.href === path)) { router.push(href); return; }
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("onedesk.recent-tools") || "[]");
      const previous = Array.isArray(saved) ? saved.filter((p): p is string => typeof p === "string" && tools.some(t => t.href === p)) : [];
      const next = [path, ...previous.filter(p => p !== path)].slice(0, 5);
      localStorage.setItem("onedesk.recent-tools", JSON.stringify(next)); setRecent(next);
    } catch { setRecent(previous => [path, ...previous.filter(p => p !== path)].slice(0, 5)); }
    if (path === "/qr") { openQR(); return; }
    if (pathname !== "/" || !document.getElementById("workstation")) { router.push(href); return; }
    setActive(path);
    setPanes(previous => {
      const current = previous[path];
      const hasOptions = href.includes("?");
      if (current && !hasOptions) return previous;
      return { ...previous, [path]: { href, revision: (current?.revision ?? -1) + 1 } };
    });
    if (scroll) requestAnimationFrame(() => document.getElementById("workstation")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [pathname, router, openQR]);
  return <Context.Provider value={{ active, panes, recent, openTool }}>{children}</Context.Provider>;
}