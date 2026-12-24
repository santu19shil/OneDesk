"use client";

import { useState } from "react";

export function Assistance() {
  const [service, setService] = useState("Government exam application");
  const [details, setDetails] = useState("");
  
  const message = "Hi Deskplix, I need help with: " + service + "." + (details.trim() ? " Details: " + details.trim() : "");

  return <section className="assistance-panel" aria-labelledby="assistance-title">
    <div><h2 id="assistance-title">Need help with a form or document?</h2>
      <p>Request a quote for government exam, scholarship, PAN card or college exam forms on WhatsApp.</p></div>
    <div className="assistance-fields">
      <label className="field-label">Service<select value={service} onChange={e => setService(e.target.value)}>
        {["Government exam application", "Scholarship application", "PAN card application", "College exam form", "Document preparation", "Other online work"].map(s => <option key={s}>{s}</option>)}
      </select></label>
      <label className="field-label">Brief details (optional)<input value={details} maxLength={100} onChange={e => setDetails(e.target.value)} placeholder="Brief description"/></label>
      <div className="message-preview"><strong>Message preview</strong><p>{message}</p></div>
      <a className="primary-action" href={"https://wa.me/916033571851?text=" + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">Chat on WhatsApp ↗</a>
    </div>
  </section>;
}
