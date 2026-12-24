export function parsePages(value: string, count: number) {
  if (!Number.isSafeInteger(count) || count < 1) throw new Error("The document has no valid pages.");
  const indices = new Set<number>();
  for (const part of value.split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error("Enter page numbers or ranges, such as 1, 3-5.");
    const start = Number(match[1]), end = Number(match[2] ?? match[1]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end > count || start > end) throw new Error("Page ranges must be within the document.");
    for (let page = start; page <= end; page++) indices.add(page - 1);
  }
  return [...indices];
}
