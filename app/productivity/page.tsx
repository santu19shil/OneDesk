"use client";

import { ToolFrame, ToolTitle } from "@/components/workspace-frame";


import Link from "next/link";
import { useEffect, useState } from "react";

type Entry = { id: string; text: string; done: boolean };
type Workspace = { tasks: Entry[]; habits: Entry[]; habitDay: string; plan: string; notes: string; projects: Entry[] };
const empty: Workspace = { tasks: [], habits: [], habitDay: "", plan: "", notes: "", projects: [] };
const key = "onedesk.workspace.v1";
const sections = ["Tasks", "Daily plan", "Focus timer", "Habits", "Projects", "Notes"] as const;
type Section = (typeof sections)[number];
function today() {
  const date = new Date();
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function validEntries(value: unknown): Entry[] {
  return Array.isArray(value) ? value.filter((item): item is Entry =>
    item && typeof item.id === "string" && typeof item.text === "string" && typeof item.done === "boolean") : [];
}

export default function ProductivityPage() {
  const [section, setSection] = useState<Section>("Tasks");
  const [data, setData] = useState<Workspace>(empty);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [draft, setDraft] = useState("");
  const [remaining, setRemaining] = useState(25 * 60);
  const [deadline, setDeadline] = useState<number | null>(null);
  // Restore browser storage after hydration and report storage failures.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && typeof saved === "object") setData({
          tasks: validEntries(saved.tasks), habits: validEntries(saved.habits).map(h => ({ ...h, done: saved.habitDay === today() && h.done })),
          habitDay: today(), projects: validEntries(saved.projects),
          plan: typeof saved.plan === "string" ? saved.plan : "", notes: typeof saved.notes === "string" ? saved.notes : "",
        });
      } else setData(prev => ({ ...prev, habitDay: today() }));
    } catch { setStorageError(true); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded || storageError) return;
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch { setStorageError(true); }
  }, [data, loaded, storageError]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    const rollover = () => {
      const day = today();
      setData(prev => prev.habitDay === day ? prev : {
        ...prev, habitDay: day, habits: prev.habits.map(h => ({ ...h, done: false })),
      });
    };
    const timer = window.setInterval(rollover, 60000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setDeadline(null);
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [deadline]);
  const listKey = section === "Tasks" ? "tasks" : section === "Habits" ? "habits" : "projects";
  function add(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    const entry = { id: crypto.randomUUID(), text: draft.trim(), done: false };
    setData(prev => ({ ...prev, [listKey]: [...prev[listKey], entry], ...(listKey === "habits" ? { habitDay: today() } : {}) }));
    setDraft("");
  }
  function toggle(id: string) {
    setData(prev => ({ ...prev, [listKey]: prev[listKey].map(item => item.id === id ? { ...item, done: !item.done } : item) }));
  }
  return <ToolFrame>
    <ToolTitle>Productivity</ToolTitle><p>Plan your work and keep notes in this browser.</p>
    <div className="tool-workbench">
      <nav className="operation-nav" aria-label="Productivity tools">
        {sections.map(item => <button key={item} aria-pressed={section === item} onClick={() => { setSection(item); setDraft(""); }}>{item}</button>)}
        <Link href="/documents">Document templates</Link>
      </nav>
      <section className="work-panel">
        <h2>{section}</h2>
        {storageError && <p role="status">Browser storage is unavailable. Changes may not persist.</p>}
        {(section === "Tasks" || section === "Habits" || section === "Projects") && <>
          <form className="field-row" onSubmit={add}>
            <label className="field-label">{section === "Tasks" ? "New task" : section === "Habits" ? "New habit" : "New project"}
              <input value={draft} onChange={e => setDraft(e.target.value)} maxLength={200} required/></label>
            <button className="primary-action" type="submit" disabled={!loaded || !draft.trim()}>Add</button>
          </form>
          {data[listKey].length ? <ul className="entry-list">{data[listKey].map(item => <li key={item.id}>
            <label><input type="checkbox" checked={item.done} onChange={() => toggle(item.id)}/> <span>{item.text}</span></label>
            <button onClick={() => setData(prev => ({ ...prev, [listKey]: prev[listKey].filter(entry => entry.id !== item.id) }))} aria-label={"Remove " + item.text}>Remove</button>
          </li>)}</ul> : <p>No entries yet.</p>}
        </>}
        {(section === "Daily plan" || section === "Notes") && <label className="field-label">
          {section === "Daily plan" ? "Plan for your day" : "Your notes"}
          <textarea rows={8} value={section === "Daily plan" ? data.plan : data.notes}
            onChange={e => setData(prev => ({ ...prev, [section === "Daily plan" ? "plan" : "notes"]: e.target.value }))}/>
        </label>}
        {section === "Focus timer" && <>
          <p className="timer-value" role="timer">{String(Math.floor(remaining / 60)).padStart(2, "0")}:{String(remaining % 60).padStart(2, "0")}</p>
          <div className="field-row">
            <button className="primary-action" onClick={() => setDeadline(deadline ? null : Date.now() + remaining * 1000)}>{deadline ? "Pause" : "Start"}</button>
            <button className="secondary-action" onClick={() => { setDeadline(null); setRemaining(25 * 60); }}>Reset</button>
          </div>
        </>}
        <p className="storage-note">Workspace entries are saved in this browser when storage is available.</p>
      </section>
    </div>
  </ToolFrame>;
}
