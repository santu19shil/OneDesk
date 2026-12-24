"use client";

import { useState } from "react";
import Link from "next/link";
import { Files, ArrowUpRight } from "lucide-react";
import { tools, presetActions } from "./tool-catalog";
import { useWorkstation } from "./workstation-navigation";
import { FileIntake } from "./intake";

const categories = ["All Tools", "PDF & Docs", "Exam & Photo", "Print & ID", "Calculators & Everyday"] as const;
const entries = [
  { href: "/pdf-tools", category: 1, format: "PDF", description: "Merge, split, compress, rotate and watermark your PDF document pages." },
  { href: "/photo-signature", category: 2, format: "JPG/PNG", description: "Crop and resize photos and signatures for online application forms." },
  { href: "/id-card-studio", category: 3, format: "PDF/JPG", description: "Design front and back ID cards for your staff members." },
  { href: "/print-studio", category: 3, format: "PDF", description: "Arrange documents and photos for printing on paper or PDF export." },
  { href: "/calculators", category: 4, format: "NUM", description: "Calculate cut-off ages, percentages, dates and everyday results with simple tools." },
  { href: "/qr", category: 4, format: "PNG/SVG", description: "Create downloadable QR codes for links, text and payments as images." },
  { href: "/productivity", category: 4, format: "LOCAL", description: "Keep track of tasks, habits and focused work sessions in one place." },
] as const;

const presetLabels = ["UPSC / SSC Photo 20–50 KB · 350×450 px", "Signature 10–20 KB · 140×60 px", "PDF Compress < 200 KB", "Cut-Off Age Calculator"];

export function ToolDirectory() {
  const [category, setCategory] = useState(0);
  const { openTool, recent } = useWorkstation();
  function visit(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openTool(href);
  }
  return <>
    <section className="directory-hero">
      <h1>Document, Photo &amp; Exam Utilities</h1>
      <p>Edit PDFs, prepare photos, and calculate cut-off ages offline.</p>
    </section>
    <div className="category-tabs" role="group" aria-label="Filter tools">
      {categories.map((name, index) => <button key={name} aria-pressed={category === index} onClick={() => setCategory(index)}>{name}</button>)}
    </div>
    <FileIntake compact/>
    <section className="directory-section" aria-labelledby="all-tools-title">
      <div className="directory-heading"><h2 id="all-tools-title">{category ? categories[category] : "All Tools"}</h2><span className="mono">{entries.filter(e => !category || e.category === category).length} tools</span></div>
      <div className="directory-grid">
        {entries.filter(e => !category || e.category === category).map(entry => {
          const tool = tools.find(t => t.href === entry.href);
          const Icon = tool?.icon ?? Files;
          return <Link key={entry.href} href={entry.href} className="directory-card" data-category={entry.category}
            onClick={event => visit(event, entry.href)}>
            <span className="card-top"><span className="card-icon"><Icon size={20} aria-hidden="true"/></span><span className="card-format mono">{entry.format}</span></span>
            <h3>{tool?.title ?? "PDF Tools"}</h3>
            <p>{entry.description}</p><ArrowUpRight className="card-arrow" size={15} aria-hidden="true"/>
          </Link>;
        })}
      </div>
    </section>
    <section className="directory-presets" id="exam-presets">
      <h2>Exam Presets</h2>
      <div className="directory-chips">{presetActions.map((preset, i) => <Link key={preset.href} href={preset.href} onClick={event => visit(event, preset.href)}>{presetLabels[i]}</Link>)}</div>
      <h3>Recently Used</h3>
      <div className="directory-chips">{recent.length ? recent.map(href => <Link key={href} href={href} onClick={event => visit(event, href)}>{tools.find(t => t.href === href)?.title}</Link>) :
        [presetActions[2], presetActions[0], presetActions[3]].map(p => <Link key={p.href} href={p.href} onClick={event => visit(event, p.href)}>{p.title}</Link>)}</div>
    </section>
    <section className="directory-trust" aria-label="Privacy &amp; Exam Standards">
      <div><strong>Local Browser Processing</strong></div><div><strong>No File Uploads</strong></div>
      <div><strong>Privacy &amp; Exam Standards</strong><span className="mono">UPSC · SSC · IBPS · State PSC</span></div>
    </section>
  </>}
