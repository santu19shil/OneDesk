import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import { readFile } from "node:fs/promises";

const port = 3197;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: "pipe" });
const base = "http://localhost:" + port;
let browser;
try {
  for (let attempt = 0; attempt < 60; attempt++) {
    try { if ((await fetch(base)).ok) break; } catch {}
    if (attempt === 59) throw new Error("Server did not start");
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_BROWSER_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_BROWSER_EXECUTABLE } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const route of ["/", "/pdf-tools", "/photo-signature", "/calculators", "/documents", "/productivity", "/scholarships", "/jobs-exams", "/scholarships/rag", "/jobs-exams/rag", "/about", "/privacy", "/terms", "/accessibility"]) {
    const response = await page.goto(base + route);
    assert.equal(response?.status(), 200, route);
    assert.equal(await page.locator("h1").count(), 1, "One heading on " + route);
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    assert.ok(dimensions.content <= dimensions.viewport, "Horizontal overflow on " + route + ": " + JSON.stringify(dimensions));
  }
  await page.goto(base);
  await page.getByRole("button", { name: "large text size" }).click();
  assert.equal(await page.locator("html").getAttribute("data-text-size"), "large");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "No overflow with large text");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-text-size"), "large");
  await page.getByRole("button", { name: "normal text size" }).click();
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.getByRole("button", { name: "Close navigation menu" }).click();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search tools" });
  await dialog.getByRole("combobox", { name: "Search tools" }).fill("signature");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/photo-signature?tool=signature");
  await page.goto(base);
  await page.keyboard.press("Control+k");
  await dialog.getByRole("combobox", { name: "Search tools" }).fill("Age Calculator");
  await page.keyboard.press("Enter");
  await page.getByRole("heading", { name: "Age Calculator" }).waitFor();
  await page.getByLabel("Birth Year").fill("2000");
  await page.getByLabel("Current Year").fill("2026");
  await page.getByRole("button", { name: "Calculate", exact: true }).click();
  assert.equal(await page.locator("#result-value").textContent(), "26.00");
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const bytes = Buffer.from(await pdf.save());
  await page.goto(base);
  await page.locator(".intake-select input").setInputFiles({ name: "intake.pdf", mimeType: "application/pdf", buffer: bytes });
  await page.waitForURL("**/pdf-tools?tool=merge");
  await page.locator(".file-list li").filter({ hasText: "intake.pdf" }).waitFor();
  await page.locator("#pdf-file").setInputFiles({ name: "extra.pdf", mimeType: "application/pdf", buffer: bytes });
  await page.locator(".file-list li").filter({ hasText: "extra.pdf" }).waitFor();
  assert.equal(await page.locator(".file-list li").filter({ hasText: "intake.pdf" }).count(), 1);
  await page.goto(base);
  await page.locator(".intake-select input").setInputFiles({
    name: "photo.png", mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=", "base64"),
  });
  await page.waitForURL("**/photo-signature?tool=passport");
  await page.getByRole("button", { name: "Download image" }).waitFor();
  await page.waitForFunction(() => !document.querySelector("button.primary-action")?.disabled);
  await page.goto(base + "/pdf-tools?tool=merge");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "first.pdf", mimeType: "application/pdf", buffer: bytes },
    { name: "second.pdf", mimeType: "application/pdf", buffer: bytes },
  ]);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Process PDF" }).click();
  const download = await downloadPromise;
  const merged = await PDFDocument.load(await readFile(await download.path()));
  assert.equal(merged.getPageCount(), 2);
  await page.goto(base + "/productivity");
  await page.getByLabel("New task").fill("Review notes");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.reload();
  await page.getByText("Review notes").waitFor();
  assert.deepEqual(errors, []);
  console.log("Responsive and interaction checks passed.");
} finally {
  await browser?.close();
  server.kill();
}
