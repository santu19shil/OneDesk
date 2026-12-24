"use client";

import { useEffect, useState } from "react";
import { closingSoon, deadlineLabel, jobs, reviewed, scholarships } from "@/lib/portal-listings";

type Filter = { label: string; options: readonly string[] };
const scholarshipFilters: Filter[] = [
  { label: "Level", options: ["Pre-Matric", "Post-Matric", "UG", "PG"] },
  { label: "Category", options: ["General", "SC", "ST", "OBC", "Minority"] },
  { label: "Scope", options: ["Central", "State"] },
];
const jobFilters: Filter[] = [
  { label: "Sector", options: ["UPSC", "SSC", "Banking", "Railways", "State PSC", "Defence"] },
  { label: "Qualification", options: ["10th", "12th", "Graduate", "B.Tech"] },
];

export function ListingTable({ kind }: { kind: "scholarships" | "jobs" }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [tracked, setTracked] = useState(false);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("onedesk.scholarship-bookmarks") || "[]");
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setBookmarks(saved.filter((v): v is string => typeof v === "string"));
      }
    } catch { /* Storage may be unavailable or invalid. */ }
  }, []);
  function toggle(name: string) {
    const next = bookmarks.includes(name) ? bookmarks.filter(n => n !== name) : [...bookmarks, name];
    setBookmarks(next);
    try { localStorage.setItem("onedesk.scholarship-bookmarks", JSON.stringify(next)); setStorageError(""); }
    catch { setStorageError("Bookmarks could not be saved in this browser."); }
  }
  const term = query.trim().toLowerCase();
  const scholarshipRows = scholarships.filter(row => {
    const level = filters.Level;
    const matchesLevel = !level || (level === "Post-Matric" ? row.level.some(l => l === "UG" || l === "PG") : (row.level as readonly string[]).includes(level));
    return matchesLevel && (!filters.Category || (row.category as readonly string[]).includes(filters.Category)) &&
      (!filters.Scope || row.scope === filters.Scope) && (!tracked || bookmarks.includes(row.name)) &&
      [row.name, row.provider, row.eligibility].join(" ").toLowerCase().includes(term);
  });
  const jobRows = jobs.filter(row => (!filters.Sector || row.sector === filters.Sector) &&
    (!filters.Qualification || (row.qualification as readonly string[]).includes(filters.Qualification)) &&
    [row.name, row.body, row.eligibility].join(" ").toLowerCase().includes(term));
  const filtersList = kind === "scholarships" ? scholarshipFilters : jobFilters;
  function reset() { setQuery(""); setFilters({}); setTracked(false); }
  return <>
    <div className="listing-filters" aria-label="Listing filters">
      {filtersList.map(filter => <label key={filter.label} className="field-label">{filter.label}
        <select value={filters[filter.label] || ""} onChange={e => setFilters(v => ({ ...v, [filter.label]: e.target.value }))}>
          <option value="">All</option>{filter.options.map(option => <option key={option}>{option}</option>)}
        </select></label>)}
      <label className="field-label">Search {kind === "scholarships" ? "scholarships" : "jobs and exams"}<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Name or eligibility"/></label>
      {kind === "scholarships" && <label className="check-label"><input type="checkbox" checked={tracked} onChange={e => setTracked(e.target.checked)}/> Bookmarked only</label>}
      <button className="plain-button" onClick={reset}>Reset</button>
    </div>
    <p className="listing-note">Last Verified <span className="mono">{reviewed}</span> · Reference snapshot. Check the official notice for current eligibility and dates.</p>
    {storageError && <p role="alert" className="error-text">{storageError}</p>}
    {kind === "scholarships" ? <table className="listing-table">
      <thead><tr><th>Scholarship &amp; Provider</th><th>Eligibility &amp; Income Limit</th><th>Benefit / Amount</th><th>Last Date</th><th>Official Link</th></tr></thead>
      <tbody>{scholarshipRows.map(row => <tr key={row.name}>
        <td data-label="Scholarship"><strong>{row.name}</strong><span className="scope">{row.provider}</span>
          <button className="plain-button bookmark-button" aria-pressed={bookmarks.includes(row.name)} onClick={() => toggle(row.name)}>{bookmarks.includes(row.name) ? "Bookmarked" : "Bookmark / Track"}</button></td>
        <td data-label="Eligibility">{row.eligibility}</td><td data-label="Benefit">{row.benefit}</td>
        <td data-label="Last date"><span className="mono">{row.deadline ? deadlineLabel(row.deadline) : row.deadlineNote}</span>{row.deadline && <span className="scope">{row.deadlineNote}</span>}
          {closingSoon(row.deadline) && <span className="closing-badge">Closing within 7 days</span>}</td>
        <td data-label="Official link"><a href={row.url} target="_blank" rel="noopener noreferrer">View source ↗</a></td>
      </tr>)}</tbody></table> :
      <table className="listing-table"><thead><tr><th>Post / Exam Name</th><th>Recruiting Body</th><th>Qualification &amp; Age</th><th>Vacancies</th><th>Last Date</th><th>Official Portal</th></tr></thead>
        <tbody>{jobRows.map(row => <tr key={row.name}><td data-label="Post / Exam"><strong>{row.name}</strong></td>
          <td data-label="Recruiting body">{row.body}</td><td data-label="Qualification & Age">{row.eligibility}</td>
          <td data-label="Vacancies">{row.vacancies}</td><td data-label="Last date" className="mono">{deadlineLabel(row.deadline)}</td>
          <td data-label="Official portal"><a href={row.url} target="_blank" rel="noopener noreferrer">Visit portal ↗</a></td></tr>)}</tbody></table>}
    {(kind === "scholarships" ? !scholarshipRows.length : !jobRows.length) && <p role="status" className="listing-note">No entries match. Adjust the filters or reset the search.</p>}
  </>;
}
