import { afterEach, describe, expect, it, vi } from "vitest";
import { parsePages } from "../../app/lib/pdf-pages";
import { examAge } from "../../app/lib/exam-age";
import { dateDifference, formatCalculation, nonnegativeNumber } from "../../app/lib/calculator-input";
import { validateLocalFile } from "../../app/lib/file-validation";
import { compressImage } from "../../app/lib/file-size";
import { calculateBill } from "../../app/lib/print-workflows";

afterEach(() => vi.unstubAllGlobals());

describe("file and PDF boundaries", () => {
  it("rejects empty, unsupported and oversized inputs", () => {
    expect(() => validateLocalFile({ name: "a.pdf", size: 0, type: "application/pdf" }, "pdf")).toThrow();
    expect(() => validateLocalFile({ name: "a.pdf", size: 2, type: "image/png" }, "pdf")).toThrow();
    expect(() => validateLocalFile({ name: "a.jpg", size: 20 * 1024 * 1024 + 1, type: "image/jpeg" }, "photo")).toThrow();
    expect(() => validateLocalFile({ name: "a.webp", size: 2, type: "image/webp" }, "pdf-image")).toThrow();
    expect(() => validateLocalFile({ name: "a.pdf", size: 2, type: "" }, "pdf")).not.toThrow();
  });
  it("checks page counts and large or reversed ranges", () => {
    for (const count of [0, -1, NaN, Infinity]) expect(() => parsePages("1", count)).toThrow();
    for (const range of ["0", "3-2", "1-6", "9999999999999999999999"]) expect(() => parsePages(range, 5)).toThrow();
    expect(parsePages("1", 1)).toEqual([0]);
  });
});

describe("bounded image compression", () => {
  function mockCanvas() {
    const encode = vi.fn((callback: (blob: Blob) => void, type: string, quality: number) =>
      callback(new Blob([new Uint8Array(Math.round(quality * 100000))], { type })));
    vi.stubGlobal("document", { createElement: () => ({
      width: 350, height: 450, toBlob: encode,
      getContext: () => ({ drawImage: vi.fn(), fillRect: vi.fn() }),
    }) });
    return { encode, source: { width: 350, height: 450 } as HTMLCanvasElement };
  }
  it("finds a size inside the requested range", async () => {
    const { source, encode } = mockCanvas();
    const blob = await compressImage(source, "image/jpeg", 50 * 1024, undefined, { minBytes: 20 * 1024, preserveDimensions: true });
    expect(blob.size).toBeLessThanOrEqual(50 * 1024);
    expect(blob.size).toBeGreaterThanOrEqual(20 * 1024);
    expect(encode.mock.calls.length).toBeLessThanOrEqual(11);
  });
  it("fails explicitly when a fixed-size target is impossible", async () => {
    const { source, encode } = mockCanvas();
    await expect(compressImage(source, "image/jpeg", 10, undefined, { preserveDimensions: true })).rejects.toThrow("cannot be met");
    expect(encode).toHaveBeenCalledTimes(1);
  });
  it("rejects unreachable minimums and invalid limits", async () => {
    const { source } = mockCanvas();
    await expect(compressImage(source, "image/jpeg", 200000, undefined, { minBytes: 120000 })).rejects.toThrow("minimum");
    await expect(compressImage(source, "image/jpeg", NaN)).rejects.toThrow();
  });
});

describe("date and numeric inputs", () => {
  it("rejects future births, invalid dates and reversed ranges", () => {
    expect(() => examAge("9999-01-01", "9999-01-02")).toThrow("future");
    expect(() => dateDifference("2025-02-29", "2025-03-01")).toThrow();
    expect(() => dateDifference("2025-03-02", "2025-03-01")).toThrow();
    expect(dateDifference("2024-02-28", "2024-03-01")).toBe(2);
  });
  it("rejects empty and negative input and formats decimals", () => {
    for (const value of ["", " ", "-1", "Infinity", "abc"]) expect(() => nonnegativeNumber(value)).toThrow();
    expect(nonnegativeNumber("0")).toBe(0);
    expect(formatCalculation(0.1 + 0.2)).toBe("0.30");
  });
  it("rejects zero or negative print quantities and keeps costs in paise", () => {
    const bill = { pages: "1", copies: "1", duplex: false, rate: "0.10", unitCost: "0.05", paperCost: "0", paperCharge: "0.20", extras: "0", extraCost: "0", discount: "0" };
    expect(calculateBill(bill).total).toBe(30);
    for (const value of ["0", "-1", "", "1.5"]) expect(() => calculateBill({ ...bill, copies: value })).toThrow();
    expect(() => calculateBill({ ...bill, pages: "0" })).toThrow();
  });
});
