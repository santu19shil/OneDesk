"use client";

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { EmbeddedWorkspace } from "./workspace-frame";
import { useWorkstation } from "./workstation-navigation";
import { FileIntake } from "./intake";
import { QRGenerator } from "./qr-dialog";
import { groups, presetActions, tools } from "./tool-catalog";
import { examAge } from "@/lib/exam-age";
import { notify } from "@/lib/feedback";

const workspaces: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  "/pdf-tools": lazy(() => import("../pdf-tools/page")),
  "/photo-signature": lazy(() => import("../photo-signature/page")),
  "/documents": lazy(() => import("../documents/page")),
  "/scholarships": lazy(() => import("../scholarships/page")),
  "/jobs-exams": lazy(() => import("../jobs-exams/page")),
  "/calculators": lazy(() => import("../calculators/page")),
  "/productivity": lazy(() => import("../productivity/page")),
  "/qr": lazy(async () => ({ default: QRWorkspace })),
};
function QRWorkspace() { return <section className="qr-workspace"><h2>QR Code Generator</h2><QRGenerator/></section>; }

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
    <div className="preset-buttons">{presetActions.slice(0, 3).map(preset =>
      <button key={preset.href} className="plain-button" onClick={() => openTool(preset.href, false)}>{preset.title}</button>)}</div>
    <div className="inline-age">
      <label className="field-label">Date of birth<input type="date" value={birth} onChange={e => setBirth(e.target.value)}/></label>
      <label className="field-label">As-of date<input type="date" value={asOf} onChange={e => setAsOf(e.target.value)}/></label>
      <output className="age-output mono" aria-live="polite">{age ? age.years + " Y • " + age.months + " M • " + age.days + " D" : birth && asOf ? "Check date order" : "Years • Months • Days"}</output>
    </div>
  </section>;
}

export function Workstation() {
  const { active, panes, recent, openTool } = useWorkstation();
  const [filter, setFilter] = useState(-1);
  const labels = ["File & Image", "Career & Education", "Everyday Utilities"];
  const visible = tools.filter(tool => filter === -1 || tool.group === groups[filter]);
  return <section id="workstation" className="workstation" aria-labelledby="workstation-title">
    <div className="workstation-heading"><h2 id="workstation-title">Interactive Workstation</h2><span className="mono">{tools.length} tools</span></div>
    <div className="workstation-split">
      <aside className="tool-rail" aria-label="Utility navigation">
        <div className="rail-filters" role="group" aria-label="Tool categories">
          {["All (8)", ...labels].map((label, i) => <button key={label} aria-pressed={filter === i - 1} onClick={() => setFilter(i - 1)}>{label}</button>)}
        </div>
        <nav className="rail-tools" aria-label="Tools">
          {visible.map(tool => <button key={tool.href} aria-current={active === tool.href ? "true" : undefined} onClick={() => openTool(tool.href, false)}>
            <span className="rail-indicator" aria-hidden="true"/><span>{tool.title}</span><small className="mono">{tool.formats.join("/")}</small>
          </button>)}
        </nav>
        <section className="recent-tools"><h3>Recently Used</h3>
          {recent.length ? recent.map(path => <button key={path} onClick={() => openTool(path, false)}>{tools.find(t => t.href === path)?.title}<ArrowRight size={14} aria-hidden="true"/></button>) :
            <p>Opened tools will appear here.</p>}
        </section>
      </aside>
      <div className="live-workspace">
        <ExamStrip/>
        {Object.entries(panes).map(([path, pane]) => <ToolMount key={path + ":" + pane.revision} path={path} href={pane.href} active={path === active}/>)}
      </div>
    </div>
  </section>;
}

function ToolMount({ path, href, active }: { path: string; href: string; active: boolean }) {
  const params = useMemo(() => new URL(href, "https://onedesk.invalid").searchParams, [href]);
  const Component = workspaces[path];
  if (!Component) return null;
  return <div className="mounted-tool" hidden={!active}>
    <EmbeddedWorkspace.Provider value={params}>
      <Suspense fallback={<p role="status">Loading utility…</p>}><Component/></Suspense>
    </EmbeddedWorkspace.Provider>
  </div>;
}