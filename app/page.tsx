import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { groups, tools } from "@/components/tool-catalog";
import { FileIntake } from "@/components/intake";

const groupIds = ["services-documents", "services-education", "services-utilities"];

export default function HomePage() {
  return <main className="home-page">
    <section className="portal-hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <h1 id="home-title">Unified Portal for Document Processing, Exam Applications &amp; Everyday Utilities</h1>
        <p>Prepare PDFs, photos and signatures directly in your browser. File operations run locally on your device, with no uploads to a server.</p>
        <div className="hero-actions">
          <Link className="hero-primary" href="#tools">Browse All Utilities <ArrowRight aria-hidden="true"/></Link>
          <Link className="hero-secondary" href="/photo-signature?tool=passport&amp;presets=1">Open Photo &amp; Signature Presets</Link>
        </div>
        <div className="local-notice"><ShieldCheck aria-hidden="true"/> Local file processing</div>
      </div>
      <FileIntake/>
    </section>
    <section id="tools" className="service-index" aria-labelledby="directory-title">
      <div className="index-heading">
        <div><h2 id="directory-title">Enterprise Service Index</h2><p>Browse utilities by service area.</p></div>
        <span className="service-count">{tools.length} services</span>
      </div>
      {groups.map((group, index) => {
        const entries = tools.filter(tool => tool.group === group);
        return <section className="service-group" id={groupIds[index]} key={group} aria-labelledby={"group-" + index}>
          <div className="service-group-heading">
            <h3 id={"group-" + index}><span className="group-number">0{index + 1}.</span> {group}</h3>
            <span className="service-count">{entries.length} services</span>
          </div>
          <div className="service-table">
            <div className="service-table-head" aria-hidden="true"><span>Service</span><span>Functional scope</span><span>Formats</span><span>Action</span></div>
            {entries.map(tool => <div className="service-row" key={tool.code}>
              <div className="service-name"><tool.icon aria-hidden="true"/><span><small>{tool.code}</small><strong>{tool.title}</strong></span></div>
              <p>{tool.description}</p>
              <div className="format-tags">{tool.formats.map(format => <span key={format}>{format}</span>)}</div>
              <Link className="service-action" href={tool.href} aria-label={"Open Utility: " + tool.title}>Open Utility <ArrowRight aria-hidden="true"/></Link>
            </div>)}
          </div>
        </section>;
      })}
    </section>
  </main>;
}
