export function nonnegativeNumber(value: string | number): number {
  if (typeof value === "string" && !value.trim()) throw new Error("Complete all fields.");
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new Error("Enter finite, non-negative values.");
  return number;
}

export function dateDifference(start: string, end: string) {
  function timestamp(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Choose both valid dates.");
    const date = new Date(value + "T00:00:00Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error("Choose both valid dates.");
    return date.getTime();
  }
  const difference = timestamp(end) - timestamp(start);
  if (difference < 0) throw new Error("End date must be on or after start date.");
  return difference / 86400000;
}

export function formatCalculation(value: number) {
  return new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
