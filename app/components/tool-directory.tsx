"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { tools, groups, presetActions, quickActions } from "./tool-catalog";
import { useWorkstation } from "./workstation-navigation";
import { FileIntake } from "./intake";

const categories = ["All Tools", ...groups];

export function ToolDirectory() {
  const [category, setCategory] = useState(0);
  const { openTool, recent } = useWorkstation();
  const visible = tools.filter(tool => !category || tool.group === groups[category - 1]);
  function visit(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openTool(href);
  }
  return <>
    <section className="directory-hero">
      <h1>Document, Photo &amp; Exam Utilities</h1>
      <p>Edit PDFs, prepare photos, scan documents and calculate exam cut-off ages.</p>
    </section>
    <div className="category-tabs" role="group" aria-label="Filter tools">
      {categories.map((name, index) => <button key={name} aria-pressed={category === index} onClick={() => setCategory(index)}>{name}</button>)}
    </div>
    <FileIntake compact/>
    <section className="directory-section" id="tools" aria-labelledby="all-tools-title">
      <div className="directory-heading"><h2 id="all-tools-title">{categories[category]}</h2><span className="mono">{visible.length} tools</span></div>
      <div className="directory-grid">
        {visible.map(tool => <Link key={tool.href} href={tool.href} className="directory-card"
          data-category={groups.indexOf(tool.group) + 1} onClick={event => visit(event, tool.href)}>
          <span className="card-top"><span className="card-icon"><tool.icon size={20} aria-hidden="true"/></span><span className="card-format mono">{tool.formats.join("/")}</span></span>
          <h3>{tool.title}</h3><p>{tool.description}</p><ArrowUpRight className="card-arrow" size={15} aria-hidden="true"/>
        </Link>)}
      </div>
    </section>
    <section className="directory-presets" id="exam-presets">
      <h2>Quick Actions</h2>
      <div className="directory-chips">{presetActions.map(p => <Link key={p.href} href={p.href} onClick={event => visit(event, p.href)}>{p.title}</Link>)}</div>
      <h3>Recently Used</h3>
      <div className="directory-chips">{recent.length
        ? recent.map(href => <Link key={href} href={href} onClick={event => visit(event, href)}>{tools.find(t => t.href === href)?.title}</Link>)
        : [quickActions[0], quickActions[4], quickActions[6]].map(p => <Link key={p.href} href={p.href} onClick={event => visit(event, p.href)}>{p.title}</Link>)}</div>
    </section>
  </>;
}
