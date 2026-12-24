export function notify(message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("onedesk:notice", { detail: message }));
}
export function recordProcessed(bytes: number) { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("onedesk:processed", { detail: bytes })); }
