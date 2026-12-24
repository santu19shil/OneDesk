import { describe, expect, it } from "vitest";
import { parsePages } from "../../app/lib/pdf-pages";
import { searchTools, tools } from "../../app/components/tool-catalog";

describe("PDF page selection", () => {
  it("preserves requested order and removes duplicates", () => {
    expect(parsePages("3, 1-3", 4)).toEqual([2, 0, 1]);
  });
  it.each(["", "0", "4-2", "1-6", "1,,2", "abc"])("rejects invalid input %s", input => {
    expect(() => parsePages(input, 5)).toThrow();
  });
});

describe("Tool search", () => {
  it("matches keywords and trims whitespace", () => {
    expect(searchTools("  signature  ").map(tool => tool.href)).toEqual(["/photo-signature?tool=signature", "/photo-signature?tool=signature&target=20", "/photo-signature"]);
  });
  it("returns an empty result for an unknown term", () => {
    expect(searchTools("unlisted-tool")).toEqual([]);
  });
  it("lists all tools for an empty query", () => {
    expect(searchTools(" ")).toHaveLength(tools.length);
  });
});
