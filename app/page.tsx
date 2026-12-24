import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { groups, tools, quickActions } from "@/components/tool-catalog";
import { ToolSearch } from "@/components/tool-search";

export default function HomePage() {
  return <main className="home-page">
    <section className="home-intro" aria-labelledby="home-title">
      <h1 id="home-title">One Platform for Everyday Digital Needs</h1>
      <p>Practical tools for files, applications and daily work. No account required.</p>
      <ToolSearch/>
      <div className="privacy-badge"><ShieldCheck aria-hidden="true"/> <span>100% client-side &mdash; files never leave your browser</span></div>
    </section>

    <section className="quick-section" aria-labelledby="quick-title">
      <h2 id="quick-title">Quick access</h2>
      <div className="quick-strip">
        {quickActions.map(action => <Link href={action.href} key={action.href}>
          <action.icon aria-hidden="true"/><span>{action.title}</span><ArrowUpRight className="quick-arrow" aria-hidden="true"/>
        </Link>)}
      </div>
    </section>

    <section id="tools" className="directory" aria-labelledby="directory-title">
      <div className="directory-heading"><h2 id="directory-title">Tool directory</h2><span>{tools.length} tools</span></div>
      {groups.map(group => {
        const entries = tools.filter(tool => tool.group === group);
        return <section className="directory-group" key={group} aria-label={group}>
          <div className="group-heading"><h3>{group}</h3><span>{entries.length} tools</span></div>
          <div className="directory-list">
            {entries.map(tool => <Link href={tool.href} className="directory-item" key={tool.href}>
              <span className="directory-icon"><tool.icon aria-hidden="true"/></span>
              <span className="directory-copy"><strong>{tool.title}</strong><span>{tool.description}</span></span>
              <ArrowUpRight className="directory-arrow" aria-hidden="true"/>
            </Link>)}
          </div>
        </section>;
      })}
    </section>
  </main>;
}
