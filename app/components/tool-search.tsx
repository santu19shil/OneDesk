"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { searchTools } from "./tool-catalog";

export function ToolSearch({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  const id = useId();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = searchTools(query);
  const listId = id + "-results";
  return <div className="tool-search">
    <div className="search-field">
      <Search aria-hidden="true"/>
      <input aria-label="Search tools" placeholder={compact ? "Search utilities" : "Search tools, e.g. PDF or signature"}
        role="combobox" aria-expanded={Boolean(query.trim())} aria-controls={listId}
        aria-autocomplete="list" aria-activedescendant={query.trim() && results[active] ? id + "-option-" + active : undefined}
        value={query} onChange={event => { setQuery(event.target.value); setActive(0); }}
        onKeyDown={event => {
          if (event.key === "ArrowDown" && results.length) { event.preventDefault(); setActive(i => (i + 1) % results.length); }
          if (event.key === "ArrowUp" && results.length) { event.preventDefault(); setActive(i => (i + results.length - 1) % results.length); }
          if (event.key === "Enter" && query.trim() && results[active]) {
            event.preventDefault(); router.push(results[active].href); setQuery(""); onNavigate?.();
          }
          if (event.key === "Escape" && query) { event.preventDefault(); event.stopPropagation(); setQuery(""); setActive(0); }
        }}/>
    {!compact && <kbd className="field-shortcut">Ctrl / Cmd + K</kbd>}
    </div>
    <div id={listId} role="listbox" aria-label="Tool results" className="search-results" hidden={!query.trim()}>
      {results.map((tool, index) => <Link key={tool.href} href={tool.href} role="option" id={id + "-option-" + index}
        aria-selected={index === active} tabIndex={-1} onMouseEnter={() => setActive(index)}
        onClick={() => { setQuery(""); onNavigate?.(); }}>
        <tool.icon aria-hidden="true"/><span>{tool.title}</span><ArrowUpRight className="result-arrow" aria-hidden="true"/>
      </Link>)}
      {!results.length && <p role="status">No tools matched &mdash; try &apos;PDF&apos; or &apos;signature&apos;.</p>}
    </div>
  </div>;
}
