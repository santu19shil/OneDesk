function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Choose valid dates.");
  const date = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error("Choose valid dates.");
  return date;
}
function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const end = new Date(result);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  result.setUTCDate(Math.min(date.getUTCDate(), end.getUTCDate()));
  return result;
}
export function examAge(birth: string, cutoff: string) {
  const start = parseDate(birth), end = parseDate(cutoff);
  if (start.toISOString().slice(0, 10) > new Date().toISOString().slice(0, 10)) throw new Error("Date of birth cannot be in the future.");
  if (start > end) throw new Error("Date of birth must be on or before the cut-off date.");
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  if (addMonths(start, months) > end) months--;
  const anchor = addMonths(start, months);
  return { years: Math.floor(months / 12), months: months % 12, days: Math.round((end.getTime() - anchor.getTime()) / 86400000) };
}
