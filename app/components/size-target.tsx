"use client";

import type { SizeUnit } from "@/lib/file-size";
export function SizeTarget({ value, unit, onValue, onUnit }: {
  value: string; unit: SizeUnit; onValue: (n: string) => void; onUnit: (u: SizeUnit) => void;
}) {
  return <fieldset className="size-target"><legend>Maximum output size</legend>
    <div className="field-row">
      <label className="field-label">Target size<input type="number" min="0.001" step="any" value={value} onChange={e => onValue(e.target.value)}/></label>
      <label className="field-label">Unit<select value={unit} onChange={e => onUnit(e.target.value as SizeUnit)}><option>KB</option><option>MB</option></select></label>
    </div>
    <div className="button-row" aria-label="Size presets">{[20, 50, 100, 200, 500].map(n =>
      <button type="button" className="plain-button" key={n} onClick={() => { onValue(String(n)); onUnit("KB"); }}>{n} KB</button>)}</div>
  </fieldset>;
}