"use client";

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { EmbeddedWorkspace } from "./workspace-frame";
import { useWorkstation } from "./workstation-navigation";
import { FileIntake } from "./intake";
import { QRButton } from "./qr-dialog";
import { groups, presetActions, tools } from "./tool-catalog";
import { examAge } from "@/lib/exam-age";
import { notify } from "@/lib/feedback";

const workspaces: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  "/id-card-studio": lazy(() => import("../id-card-studio/page")),
  "/text-files": lazy(() => import("../text-files/page")),
  "/print-studio": lazy(() => import("../print-studio/page")),  "/print-job": lazy(() => import("../print-job/page")),  "/background-studio": lazy(() => import("../background-studio/page")),  "/mixed-photo-sheets": lazy(() => import("../mixed-photo-sheets/page")),  "/document-scanner": lazy(() => import("../document-scanner/page")),
  "/pdf-tools": lazy(() => import("../pdf-tools/page")),
  "/photo-signature": lazy(() => import("../photo-signature/page")),
  "/documents": lazy(() => import("../documents/page")),
  "/calculators": lazy(() => import("../calculators/page")),
  "/productivity": lazy(() => import("../productivity/page")),
  
};
function QRWorkspace() { return <section className="qr-workspace"><h2>QR Code Generator</h2><QRButton/></section>; }

export function CommandHero() {
  return <section className="command-hero" aria-labelledby="portal-title">
    <div className="hero-copy">
      <p className="eyebrow">BROWSER-NATIVE DOCUMENT &amp; EXAM PORTAL</p>
      <h1 id="portal-title">Document, Image &amp; Exam Utilities—Processed 100% Locally.</h1>
      <p className="hero-description">Prepare documents, photos and exam applications in your browser. Your files stay on your device throughout processing.</p>
      <div className="hero-actions">
        <a className="primary-action" href="#workstation">Open Interactive Workstation <ArrowDown size={16} aria-hidden="true"/></a>
        <a className="plain-button" href="#exam-presets">Load Exam Presets</a>
      </div>
      <div className="proof-strip"><span>0 Bytes Uploaded</span><span>{tools.length} Integrated Tools</span><span>Offline-Capable Canvas</span></div>
    </div>
    <FileIntake/>
  </section>;
}

function ExamStrip() {
  const { openTool } = useWorkstation();
  const [birth, setBirth] = useState("");
  const [asOf, setAsOf] = useState("");
  const [copied, setCopied] = useState(false);  const [includeStamp, setIncludeStamp] = useState(true);
  const age = useMemo(() => {
    if (!birth || !asOf) return null;
    try { return examAge(birth, asOf); } catch { return null; }
  }, [birth, asOf]);
  useEffect(() => {
    if (!age) return;
    const timer = setTimeout(() => notify("Age calculated: " + age.years + " years, " + age.months + " months, " + age.days + " days."), 600);
    return () => clearTimeout(timer);
  }, [age]);
  return <section className="exam-strip" id="exam-presets" aria-labelledby="presets-title">
    <h2 id="presets-title">Exam Presets &amp; Inline Cut-Off Age</h2>
    <div className="preset-cards">{presetActions.slice(0, 3).map((preset, index) =>      <div className="preset-card" key={preset.href}>        <button className="plain-button" onClick={() => {          const url = new URL(preset.href, window.location.origin);          if (index === 0) {            if (includeStamp) url.searchParams.set("stamp", "1");            else url.searchParams.delete("stamp");          }          openTool(url.pathname + url.search, false);        }}>{preset.title}</button>        {index < 2 && <span className="preset-spec mono">{index === 0 ? "350×450 px · JPG" : "140×60 px · JPG"}</span>}        {index === 0 && <label className="stamp-option"><input type="checkbox" checked={includeStamp} onChange={e => setIncludeStamp(e.target.checked)}/> Include Name + Date of Photo (DOP) strip</label>}      </div>)}</div>
    <div className="inline-age">
      <label className="field-label">Date of birth<input type="date" value={birth} onChange={e => { setBirth(e.target.value); setCopied(false); }}/></label>
      <label className="field-label">As-of date<input type="date" value={asOf} onChange={e => { setAsOf(e.target.value); setCopied(false); }}/></label>
      <div className="date-shortcuts">{[["01 Jan 2026", "2026-01-01"], ["01 Aug 2026", "2026-08-01"], ["Today", "today"]].map(([label, value]) =>
        <button key={value} className="plain-button" onClick={() => { const now = new Date(); setAsOf(value === "today" ? [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-") : value); setCopied(false); }}>{label}</button>)}</div>
      <output className={"age-output mono" + (!age ? " age-example" : "")} aria-live="polite">{age ? age.years + " Years • " + age.months + " Months • " + age.days + " Days" : birth && asOf ? "Check date order" : "Example: 24 Years • 03 Months • 12 Days"}</output>
      <button className="plain-button" disabled={!age} onClick={async () => {
        if (!age) return;
        try { await navigator.clipboard.writeText(age.years + " Years • " + age.months + " Months • " + age.days + " Days"); setCopied(true); setTimeout(() => setCopied(false), 2000); }
        catch { notify("Copy unavailable in this browser."); }
      }}>{copied ? "Copied ✓" : "Copy Result"}</button>
    </div>
  </section>;
}

export function Workstation() {
  const { active, panes, recent, openTool } = useWorkstation();
  const [filter, setFilter] = useState(-1);
  const labels = ["File & Image", "Everyday Utilities"];
  const visible = tools.filter(tool => filter === -1 || tool.group === [groups[0], groups[2]][filter]);
  return <section id="workstation" className="workstation" aria-labelledby="workstation-title">
    <div className="workstation-heading"><h2 id="workstation-title">Interactive Workstation</h2><span className="mono">{tools.length} tools</span></div>
    <div className="workstation-split">
      <aside className="tool-rail" aria-label="Utility navigation">
        <div className="rail-filters" role="group" aria-label="Tool categories">
          {["All (" + tools.length + ")", ...labels].map((label, i) => <button key={label} aria-pressed={filter === i - 1} onClick={() => setFilter(i - 1)}>{label}</button>)}
        </div>
        <nav className="rail-tools" aria-label="Tools">
          {visible.map(tool => <button key={tool.href} aria-current={active === tool.href ? "true" : undefined} onClick={() => openTool(tool.href, false)}>
            <span className="rail-indicator" aria-hidden="true"/><span>{tool.title}</span><small className="mono">{tool.formats.join("/")}</small>
          </button>)}
        </nav>
        <section className="recent-tools"><h3>Recently Used</h3>
          {recent.length ? recent.map(path => <button key={path} onClick={() => openTool(path, false)}>{tools.find(t => t.href === path)?.title}<ArrowRight size={14} aria-hidden="true"/></button>) :
            <div className="quick-start">{[presetActions[0], presetActions[3], {title: "Merge PDF", href: "/pdf-tools?tool=merge"}].map(item => <button key={item.href} onClick={() => openTool(item.href, false)}>{item.title}</button>)}</div>}
        </section>
      </aside>
      <div className="live-workspace">
        <ExamStrip/>
        {active === "/qr" && <QRWorkspace/>}
        {Object.entries(panes).filter(([path]) => path !== "/qr").map(([path, pane]) => <ToolMount key={path + ":" + pane.revision} path={path} href={pane.href} active={path === active}/>)}
      </div>
    </div>
  </section>;
}

function ToolMount({ path, href, active }: { path: string; href: string; active: boolean }) {
  const params = useMemo(() => new URL(href, "https://onedesk.invalid").searchParams, [href]);
  const Component = workspaces[path];
  if (!Component || (["/document-scanner", "/print-job", "/background-studio", "/mixed-photo-sheets", "/print-studio", "/text-files", "/id-card-studio"].includes(path) && !active)) return null;
  return <div className="mounted-tool" hidden={!active}>
    <EmbeddedWorkspace.Provider value={params}>
      <Suspense fallback={<p role="status">Loading utility…</p>}><Component/></Suspense>
    </EmbeddedWorkspace.Provider>
  </div>;
}
