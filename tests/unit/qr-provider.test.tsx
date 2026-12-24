import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QRProvider } from "../../app/components/qr-dialog";

afterEach(cleanup);

it("renders its children while providing QR controls", () => {
  render(<QRProvider><p>App content</p></QRProvider>);
  expect(screen.getByText("App content")).toBeInTheDocument();
});
