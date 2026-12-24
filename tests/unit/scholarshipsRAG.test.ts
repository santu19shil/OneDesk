import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ScholarshipSearch from "../../app/scholarships/rag-page";

describe("Scholarship search", () => {
  it("filters the official reference index as the user types", async () => {
    const user = userEvent.setup();
    render(createElement(ScholarshipSearch));
    await user.type(screen.getByRole("textbox", { name: "Search scholarships" }), "Central Sector");
    expect(screen.getByText("PM-USP Central Sector Scholarship")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(2);
  });
  it("shows an empty state and resets filters", async () => {
    const user = userEvent.setup();
    render(createElement(ScholarshipSearch));
    await user.type(screen.getByRole("textbox", { name: "Search scholarships" }), "no matching listing");
    expect(screen.getByRole("status")).toHaveTextContent("No entries match");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getAllByRole("row")).toHaveLength(4);
  });
});