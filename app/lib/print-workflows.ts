export const paperMm = {
  "4×6 inch": [101.6, 152.4], "5×7 inch": [127, 177.8],
  A4: [210, 297], A5: [148, 210], A3: [297, 420],
  Letter: [215.9, 279.4], Legal: [215.9, 355.6],
} as const;
export const photoMm = { "35×45 mm": [35, 45], "2×2 inch": [50.8, 50.8], "25×35 mm": [25, 35] } as const;
export type BillInput = {
  pages: string; copies: string; duplex: boolean; rate: string; unitCost: string;
  paperCost: string; paperCharge: string; extras: string; extraCost: string; discount: string;
};
function amount(value: string, label: string): number {
  if (!value.trim() || !/^\d+(\.\d{1,2})?$/.test(value.trim())) throw new Error(label + " must be a non-negative amount with up to two decimals.");
  const paise = Math.round(Number(value) * 100);
  if (!Number.isSafeInteger(paise) || paise > 100_000_000) throw new Error(label + " is too large.");
  return paise;
}
function count(value: string, label: string): number {
  const n = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(n) || n < 1 || n > 100000) throw new Error(label + " must be a whole number from 1 to 100,000.");
  return n;
}
export function calculateBill(input: BillInput) {
  const pages = count(input.pages, "Pages"), copies = count(input.copies, "Copies");
  const impressions = pages * copies, sheets = (input.duplex ? Math.ceil(pages / 2) : pages) * copies;
  const printing = amount(input.rate, "Selling rate") * impressions;
  const paperCharge = amount(input.paperCharge, "Paper charge") * sheets;
  const extras = amount(input.extras, "Additional charges"), discount = amount(input.discount, "Discount");
  const cost = amount(input.unitCost, "Printing cost") * impressions + amount(input.paperCost, "Paper cost") * sheets + amount(input.extraCost, "Additional cost");
  const subtotal = printing + paperCharge + extras;
  if (discount > subtotal) throw new Error("Discount cannot exceed the subtotal.");
  const total = subtotal - discount;
  if (![cost, subtotal, total].every(Number.isSafeInteger)) throw new Error("This job exceeds the supported estimate range.");
  return { impressions, sheets, printing, paperCharge, extras, discount, subtotal, total, cost, profit: total - cost };
}
export const money = (paise: number) => "INR " + (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export type Rect = { x: number; y: number; w: number; h: number };
export type SheetItem = { id: string; customer: number; w: number; h: number };
export type Placement = SheetItem & { x: number; y: number; sheet: number };
export type SheetSpec = { width: number; height: number; margin: number; gap: number };
const epsilon = 1e-7;
function overlaps(a: Rect, b: Rect) {
  return a.x < b.x + b.w - epsilon && a.x + a.w > b.x + epsilon && a.y < b.y + b.h - epsilon && a.y + a.h > b.y + epsilon;
}
function split(free: Rect, used: Rect): Rect[] {
  if (!overlaps(free, used)) return [free];
  const out: Rect[] = [];
  if (used.x > free.x) out.push({ ...free, w: used.x - free.x });
  if (used.x + used.w < free.x + free.w) out.push({ ...free, x: used.x + used.w, w: free.x + free.w - used.x - used.w });
  if (used.y > free.y) out.push({ ...free, h: used.y - free.y });
  if (used.y + used.h < free.y + free.h) out.push({ ...free, y: used.y + used.h, h: free.y + free.h - used.y - used.h });
  return out.filter(r => r.w > epsilon && r.h > epsilon);
}
function contains(a: Rect, b: Rect) {
  return a.x <= b.x + epsilon && a.y <= b.y + epsilon && a.x + a.w >= b.x + b.w - epsilon && a.y + a.h >= b.y + b.h - epsilon;
}
// MaxRects, best short-side fit. The extra gap is reserved on the right and bottom.
export function packSheets(items: SheetItem[], spec: SheetSpec, optimize = true): Placement[] {
  const { width, height, margin, gap } = spec;
  if (![width, height, margin, gap].every(Number.isFinite) || width <= 0 || height <= 0 || margin < 0 || gap < 0 ||
    width - 2 * margin <= 0 || height - 2 * margin <= 0) throw new Error("Enter valid paper dimensions, margins and spacing.");
  const usable = { x: margin, y: margin, w: width - 2 * margin + gap, h: height - 2 * margin + gap };
  const sheets: Rect[][] = [];
  const result: Placement[] = [];
  if (items.length > 500) throw new Error("Limit the job to 500 photo copies.");
  const ordered = optimize ? [...items].sort((a, b) => b.w * b.h - a.w * a.h) : items;
  for (const item of ordered) {
    if (![item.w, item.h].every(Number.isFinite) || item.w <= 0 || item.h <= 0 ||
      item.w + gap > usable.w + epsilon || item.h + gap > usable.h + epsilon) throw new Error("A photo does not fit within the paper margins.");
    let best: { sheet: number; rect: Rect; score: number; area: number } | null = null;
    const w = item.w + gap, h = item.h + gap;
    sheets.forEach((free, sheet) => free.forEach(r => {
      if (w > r.w + epsilon || h > r.h + epsilon) return;
      const score = Math.min(r.w - w, r.h - h), area = r.w * r.h - w * h;
      if (!best || score < best.score - epsilon || (Math.abs(score - best.score) < epsilon && area < best.area)) best = { sheet, rect: { x: r.x, y: r.y, w, h }, score, area };
    }));
    const chosen = best as { sheet: number; rect: Rect; score: number; area: number } | null;
    const sheet = chosen?.sheet ?? sheets.length;
    if (!chosen) sheets.push([{ ...usable }]);
    const used = chosen?.rect ?? { x: usable.x, y: usable.y, w, h };
    const free = sheets[sheet].flatMap(r => split(r, used));
    sheets[sheet] = free.filter((r, i) => !free.some((other, j) => j !== i && contains(other, r) && (!contains(r, other) || j < i)));
    result.push({ ...item, x: used.x, y: used.y, sheet });
  }
  return result;
}
export function canPlace(item: Placement, others: Placement[], spec: SheetSpec): boolean {
  const { width, height, margin, gap } = spec;
  if (item.x < margin - epsilon || item.y < margin - epsilon || item.x + item.w > width - margin + epsilon || item.y + item.h > height - margin + epsilon) return false;
  return !others.some(p => p.id !== item.id && p.sheet === item.sheet &&
    overlaps({ x: item.x - gap, y: item.y - gap, w: item.w + gap * 2, h: item.h + gap * 2 }, p));
}
