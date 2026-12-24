import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UniversalPrintStudio from "../../app/components/universal-print-studio";
import { numberDraft, validIntegerDraft } from "../../app/lib/number-draft";

afterEach(cleanup);

describe("numeric editing", () => {
  it("distinguishes an empty draft from zero and validates bounds", () => {
    expect(numberDraft("")).toBeNaN();
    expect(numberDraft("0")).toBe(0);
    expect(numberDraft("0.25")).toBe(0.25);
    for (const value of ["", "0", "-1", "1.5", "51"]) expect(validIntegerDraft(value, 1, 50)).toBe(false);
    expect(validIntegerDraft("10", 1, 50)).toBe(true);
  });

  it("lets copies be cleared and retyped without inserting zero", async () => {
    const user = userEvent.setup();
    render(<UniversalPrintStudio/>);
    const copies = screen.getByRole("spinbutton", { name: "Copies" });
    await user.clear(copies);
    expect(copies).toHaveValue(null);
    await user.type(copies, "10");
    expect(copies).toHaveValue(10);
    await user.clear(copies);
    await user.type(copies, "2");
    expect(copies).toHaveValue(2);
  });

  it("allows decimal margins and clearing them before entering a new value", async () => {
    const user = userEvent.setup();
    render(<UniversalPrintStudio/>);
    await user.selectOptions(screen.getByLabelText("Margins"), "Custom");
    const margin = screen.getByRole("spinbutton", { name: "Margin (mm)" });
    await user.clear(margin);
    expect(margin).toHaveValue(null);
    await user.type(margin, "2.5");
    expect(margin).toHaveValue(2.5);
  });
});
