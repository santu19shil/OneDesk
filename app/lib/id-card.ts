export type CardDesign = {
  name: string; id: string; role: string; organization: string; back: string;
  width: number; height: number; theme: "Classic" | "Minimal"; photo: HTMLCanvasElement | null; logo: HTMLCanvasElement | null;
};
export function drawCard(design: CardDesign, side: "Front" | "Back", dpi: number) {
  const { width: w, height: h } = design;
  if (![w, h].every(v => Number.isFinite(v) && v >= 25 && v <= 200)) throw new Error("Card dimensions must be 25–200 mm.");
  const c = document.createElement("canvas"); c.width = Math.round(w / 25.4 * dpi); c.height = Math.round(h / 25.4 * dpi);
  const context = c.getContext("2d"); if (!context) throw new Error("Canvas is unavailable.");
  const ctx: CanvasRenderingContext2D = context;
  ctx.scale(c.width / w, c.height / h); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
  const band = design.theme === "Classic" ? 11 : 7;
  ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, 0, w, band);
  function text(value: string, x: number, y: number, width: number, size: number, color: string, bold = false) {
    if (!value) return;
    ctx.fillStyle = color; ctx.textBaseline = "middle"; ctx.textAlign = "left";
    let s = size; ctx.font = (bold ? "bold " : "") + s + "px sans-serif";
    while (ctx.measureText(value).width > width && s > 1.6) { s -= .15; ctx.font = (bold ? "bold " : "") + s + "px sans-serif"; }
    ctx.save(); ctx.beginPath(); ctx.rect(x, y - size, width, size * 2); ctx.clip(); ctx.fillText(value, x, y); ctx.restore();
  }
  function contain(image: HTMLCanvasElement | null, x: number, y: number, width: number, height: number) {
    if (!image) return;
    const scale = Math.min(width / image.width, height / image.height), iw = image.width * scale, ih = image.height * scale;
    ctx.drawImage(image, x + (width - iw) / 2, y + (height - ih) / 2, iw, ih);
  }
  text(design.organization, 3, band / 2, w - (design.logo ? band + 4 : 6), Math.min(4, band * .48), "#ffffff", true);
  contain(design.logo, w - band, 1, band - 2, band - 2);
  if (side === "Front") {
    const portrait = h > w, photoW = portrait ? w * .55 : w * .27, photoH = portrait ? h * .29 : (h - band) * .72;
    const px = portrait ? (w - photoW) / 2 : 4, py = band + 3;
    ctx.fillStyle = "#e2e8f0"; ctx.fillRect(px, py, photoW, photoH); contain(design.photo, px, py, photoW, photoH);
    const x = portrait ? 4 : px + photoW + 4, available = w - x - 3;
    const y = portrait ? py + photoH + 5 : band + (h - band) * .32;
    text(design.name, x, y, available, 4.3, "#0f172a", true);
    text(design.role, x, y + 6, available, 3.2, "#475569");
    text("ID: " + design.id, x, y + 11, available, 3, "#475569");
  } else {
    const lines = design.back.split("\n").slice(0, 12);
    const lineHeight = Math.min(5, (h - band - 6) / Math.max(1, lines.length));
    lines.forEach((line, i) => text(line, 4, band + 4 + i * lineHeight, w - 8, Math.min(3.2, lineHeight * .7), "#0f172a"));
  }
  return c;
}
