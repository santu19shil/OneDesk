import { describe, expect, it } from "vitest";
import { examAge } from "../../app/lib/exam-age";
import { formatBytes, targetBytes } from "../../app/lib/file-size";
import { closingSoon, deadlineLabel } from "../../app/lib/portal-listings";

describe("Exam age", () => {
  it("handles leap-day anniversaries and month ends", () => {
    expect(examAge("2000-02-29", "2025-02-28")).toEqual({ years: 25, months: 0, days: 0 });
    expect(examAge("2001-01-31", "2001-03-01")).toEqual({ years: 0, months: 1, days: 1 });
  });
  it("rejects invalid and reversed dates", () => {
    expect(() => examAge("2001-02-29", "2025-01-01")).toThrow();
    expect(() => examAge("2025-01-02", "2025-01-01")).toThrow();
  });
});
describe("Size targets and deadlines", () => {
  it("uses binary units and rejects invalid targets", () => {
    expect(targetBytes("1.5", "MB")).toBe(1572864);
    expect(formatBytes(512)).toBe("0.5 KB");
    for (const value of ["", "0", "-1", "Infinity", "abc"]) expect(() => targetBytes(value, "KB")).toThrow();
  });
  it("highlights only upcoming deadlines within seven days", () => {
    const today = new Date("2026-12-24T10:00:00Z");
    expect(closingSoon("2026-12-31", today)).toBe(true);
    expect(closingSoon("2027-01-01", today)).toBe(false);
    expect(closingSoon("2026-12-23", today)).toBe(false);
    expect(deadlineLabel("")).toBe("Check official notice");
  });
});