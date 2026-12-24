import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ScholarshipSearch from "../../app/scholarships/rag-page";

describe("Scholarship search", () => {
  it("shows matching indexed listings", async () => {
    const user = userEvent.setup();
    render(createElement(ScholarshipSearch));
    await user.type(screen.getByRole("textbox", { name: "Search scholarships" }), "Central Sector");
    await user.click(screen.getByRole("button", { name: "Search", exact: true }));
    expect(await screen.findByRole("heading", { name: "Central Sector Scholarship" })).toBeInTheDocument();
  });
  it("shows an empty state for an unmatched search", async () => {
    const user = userEvent.setup();
    render(createElement(ScholarshipSearch));
    await user.type(screen.getByRole("textbox", { name: "Search scholarships" }), "no matching listing");
    await user.click(screen.getByRole("button", { name: "Search", exact: true }));
    expect(await screen.findByText(/No scholarships found/)).toBeInTheDocument();
  });
});
