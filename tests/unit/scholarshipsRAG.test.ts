import { describe, expect, it } from "vitest";
import { searchTools, tools } from "../../app/components/tool-catalog";

describe("Utility catalog", () => {
  it("excludes external scholarship and recruitment directories", () => {
    expect(tools.some(t => /scholarships|jobs-exams/.test(t.href))).toBe(false);
    expect(searchTools("Scholarship Finder")).toEqual([]);
  });
});
