export function notify(message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("onedesk:notice", { detail: message }));
}