"use client";

import { useState } from "react";

export function Assistance() {
  const [service, setService] = useState("Government exam application");
  const [details, setDetails] = useState("");
  
  const handleSubmit = () => {
    const message = "Hi, I need help with: " + service;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/916033571851?text=${encoded}`, "_blank");
  };

  return <section className="assistance-panel" aria-labelledby="assistance-title">
    <div><h2 id="assistance-title">Need help with a form or document?</h2></div>
    <div className="assistance-fields">
      <label className="field-label">Service<select value={service} onChange={e => setService(e.target.value)}>
        {["Government exam application", "Scholarship application", "PAN card application", "College exam form", "Document preparation", "Other online work"].map(s => <option key={s}>{s}</option>)}
      </select></label>
      <label className="field-label">Brief details (optional)<input value={details} maxLength={100} onChange={e => setDetails(e.target.value)} placeholder="Brief description"/></label>
      <button className="btn-primary" onClick={handleSubmit}>Chat on WhatsApp ↗</button>
    </div>
  </section>;
}