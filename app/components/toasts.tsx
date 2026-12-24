"use client";

import { useEffect, useRef, useState } from "react";

export function Toasts() {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    function receive(event: Event) {
      const detail = (event as CustomEvent<unknown>).detail;
      if (typeof detail !== "string") return;
      setMessage(detail);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(""), 4500);
    }
    window.addEventListener("onedesk:notice", receive);
    return () => { window.removeEventListener("onedesk:notice", receive); if (timer.current) clearTimeout(timer.current); };
  }, []);
  return <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
    {message && <div className="toast-message">{message}<button aria-label="Dismiss notification" onClick={() => setMessage("")}>×</button></div>}
  </div>;
}