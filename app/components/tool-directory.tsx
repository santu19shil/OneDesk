"use client"

import * as React from "react";
import { useState } from "react";
import { tools } from "./tool-catalog";
import { useWorkstation } from "./workstation-navigation";
import { FileIntake } from "./intake";
import Link from "next/link";
import { FilePlus, ArrowUpRight } from "lucide-react";

const categories = ["All Tools", "PDF & Docs", "Photo & Signature", "Document & Forms", "Calculators", "QR Generator"] as const;
const entries = [
  { href: "/pdf-tools", category: 0, format: "PDF", description: "Merge, split, rotate, compress PDF" },
  { href: "/photo-signature", category: 1, format: "JPG/PNG", description: "Exam photo & signature resizer" },
  { href: "/document-scanner", category: 3, format: "PDF/JPG", description: "Crop, enhance, export PDF/JPG" },
  { href: "/documents", category: 3, format: "TXT/PDF", description: "Letter, application & resume templates" },
  { href: "/calculators", category: 4, format: "NUM", description: "Cut-off age, percentage, date diff, GST, EMI" },
  { href: "/qr", category: 5, format: "PNG/SVG", description: "QR codes for links/text/UPI" },
];

export function ToolDirectory() {
  const [category, setCategory] = useState(0);
  const { openTool } = useWorkstation();
  function visit(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openTool(href);
  }
  return (
    <div className="portal-width">
      <section className="directory-hero">
        <h1>Document, Photo & Exam Utilities</h1>
        <p>Every tool you need for PDFs, photos, and exam forms—100% local.</p>
      </section>
      <div className="category-tabs" role="group" aria-label="Filter tools">
        {categories.map((name, index) => <button key={name} aria-pressed={category === index} onClick={() => setCategory(index)}>{name}</button>)}
      </div>
      <FileIntake compact />
      <section className="directory-section" aria-labelledby="all-tools-title">
        <div className="directory-heading">
          <h2 id="all-tools-title">{category ? categories[category] : "All Tools"}</h2>
          <span className="mono">{entries.filter(e => !category || e.category === category).length} tools</span>
        </div>
        <div className="directory-grid">
          {entries.filter(e => !category || e.category === category).map(entry => {
            const tool = tools.find(t => t.href === entry.href);
            const Icon = tool?.icon ?? FilePlus;
            return (
              <Link
                key={entry.href}
                href={entry.href}
                className="directory-card"
                data-category={entry.category}
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) => visit(event, entry.href)}
              >
                <span className="card-top">
                  <span className="card-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="card-format mono">{entry.format}</span>
                </span>
                <h3>{tool?.title ?? "Document Templates"}</h3>
                <p>{entry.description}</p>
                <ArrowUpRight className="card-arrow" size={15} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}