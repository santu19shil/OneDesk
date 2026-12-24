"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { searchTools, tools, presetActions } from "./tool-catalog";
import { useWorkstation } from "./workstation-navigation";

export function ToolSearch({ onNavigate, compact = false, showAll = false }: { onNavigate?: () => void; compact?: boolean; showAll?: boolean }) {
  const id = useId();
  const { openTool } = useWorkstation();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = showAll && !query.trim() ? [...tools, ...presetActions] : searchTools(query);
  const expanded = showAll || Boolean(query.trim());
  const listId = id + "-results";
  return <div className="tool-search">
    <div className="search-field">
      <Search aria-hidden="true"/>
      <input aria-label="Search tools" placeholder={compact ? "Search tools" : "Search tools, e.g. PDF or signature"}
        role="combobox" aria-expanded={expanded} aria-controls={listId}
        aria-autocomplete="list" aria-activedescendant={expanded && results[active] ? id + "-option-" + active : undefined}
        value={query} onChange={event => { setQuery(event.target.value); setActive(0); }}
        onKeyDown={event => {
          if (event.key === "ArrowDown" && results.length) { event.preventDefault(); setActive(i => (i + 1) % results.length); }
          if (event.key === "ArrowUp" && results.length) { event.preventDefault(); setActive(i => (i + results.length - 1) % results.length); }
          if (event.key === "Enter" && expanded && results[active]) {
            event.preventDefault(); openTool(results[active].href); setQuery(""); onNavigate?.();
          }
          if (event.key === "Escape" && query && !showAll) { event.preventDefault(); event.stopPropagation(); setQuery(""); setActive(0); }
        }}/>
    {!compact && <kbd className="field-shortcut">Ctrl / Cmd + K</kbd>}
    </div>
    <div id={listId} role="listbox" aria-label="Tool results" className="search-results" hidden={!expanded}>
      {results.map((tool, index) => <Link key={tool.href} href={tool.href} role="option" id={id + "-option-" + index}
        aria-selected={index === active} tabIndex={-1} onMouseEnter={() => setActive(index)}
        onClick={event => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault(); openTool(tool.href); setQuery(""); onNavigate?.(); }}>
        <tool.icon aria-hidden="true"/><span>{tool.title}</span><ArrowUpRight className="result-arrow" aria-hidden="true"/>
      </Link>)}
      {!results.length && <p role="status">No tools matched &mdash; try &apos;PDF&apos; or &apos;signature&apos;.</p>}
    </div>
  </div>;
}
