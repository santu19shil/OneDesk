"use client";

import { useState } from "react";

export function Assistance() {
  const [service, setService] = useState("Government exam application");
  const [details, setDetails] = useState("");
  const message = "Hello, I need assistance with " + service + "." + (details.trim() ? "\n" + details.trim() : "");
  return <section className="assistance-panel" aria-labelledby="assistance-title">
    <div><h2 id="assistance-title">Application &amp; Document Assistance</h2>
      <p>Request help with government exam forms, scholarships, documents or other online work.</p></div>
    <div className="assistance-fields">
      <label className="field-label">Service<select value={service} onChange={e => setService(e.target.value)}>
        {["Government exam application", "Scholarship application", "Document preparation", "Other online work"].map(s => <option key={s}>{s}</option>)}
      </select></label>
      <label className="field-label">Brief details (optional)<input value={details} maxLength={300} onChange={e => setDetails(e.target.value)} placeholder="Name of exam or task"/></label>
      <a className="primary-action" href={"https://wa.me/916033571851?text=" + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">Continue to WhatsApp ↗</a>
    </div>
    <small>Opens WhatsApp with your message. Avoid including IDs, passwords or documents.</small>
  </section>;
}
