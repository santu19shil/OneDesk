"use client";

import { useState } from "react";
import { examAge } from "@/lib/exam-age";
import { notify } from "@/lib/feedback";

export function ExamAge() {
  const [birth, setBirth] = useState("");
  const [cutoff, setCutoff] = useState("");
  const [category, setCategory] = useState("General");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  function calculate(event: React.FormEvent) {
    event.preventDefault(); setError(""); setResult("");
    try {
      if (!min || !max || !Number.isInteger(Number(min)) || !Number.isInteger(Number(max)) || Number(min) < 0 || Number(max) < Number(min))
        throw new Error("Enter valid minimum and maximum ages from the notification.");
      const age = examAge(birth, cutoff);
      notify("Age calculated: " + age.years + " years, " + age.months + " months, " + age.days + " days.");
      const eligible = age.years >= Number(min) && age.years <= Number(max);
      setResult(age.years + " years, " + age.months + " months, " + age.days + " days · " +
        (eligible ? "Within" : "Outside") + " the entered age limits for " + category + ".");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to calculate age."); }
  }
  return <section id="exam-age" className="work-panel exam-age">
    <h2>Exam Age Eligibility</h2>
    <p>Enter the cut-off date and the applicable limits from your notification. This check uses completed years.</p>
    <form onSubmit={calculate} onChange={() => { setResult(""); setError(""); }} className="exam-age-form">
      <div className="field-row"><label className="field-label">Date of birth<input type="date" required value={birth} onChange={e => setBirth(e.target.value)}/></label>
        <label className="field-label">Cut-off date<input type="date" required value={cutoff} onChange={e => setCutoff(e.target.value)}/></label></div>
      <label className="field-label">Category<select value={category} onChange={e => setCategory(e.target.value)}>
        {["General", "OBC", "SC", "ST", "EWS", "Other"].map(c => <option key={c}>{c}</option>)}</select></label>
      <div className="field-row"><label className="field-label">Minimum age (years)<input type="number" min="0" step="1" required value={min} onChange={e => setMin(e.target.value)}/></label>
        <label className="field-label">Maximum age (years)<input type="number" min="0" step="1" required value={max} onChange={e => setMax(e.target.value)}/></label></div>
      <button className="primary-action" type="submit">Check eligibility</button>
    </form>
    {error && <p className="error-text" role="alert">{error}</p>}
    {result && <p className="metrics" role="status">{result}</p>}
  </section>;
}
