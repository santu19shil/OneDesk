import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { PDFDocument, rgb } from "pdf-lib";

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
  browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_BROWSER_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_BROWSER_EXECUTABLE } : {}) });
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const route of ["/", "/pdf-tools", "/photo-signature", "/calculators", "/documents", "/productivity", "/scholarships", "/jobs-exams", "/scholarships/rag", "/jobs-exams/rag", "/qr", "/about", "/privacy", "/terms", "/accessibility"]) {
    assert.equal((await page.goto(base + route))?.status(), 200, route);
    assert.equal(await page.locator("h1").count(), 1, route);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "Overflow: " + route);
  }
  await page.goto(base);
  await page.getByRole("button", { name: "large text size" }).click();
  assert.equal(await page.locator("html").evaluate(el => getComputedStyle(el).fontSize), "18px");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await page.reload();
  assert.equal(await page.locator("html").evaluate(el => getComputedStyle(el).fontSize), "18px");
  await page.getByRole("button", { name: "normal text size" }).click();
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog", { name: "Search tools" });
  await search.getByRole("combobox").fill("signature");
  await page.keyboard.press("Enter");
  await page.getByRole("heading", { name: "Photo & Signature" }).waitFor();

  await page.getByRole("button", { name: "QR Generator" }).click();
  const qr = page.getByRole("dialog", { name: "QR Generator" });
  await qr.getByRole("button", { name: "UPI Payment" }).click();
  await qr.getByLabel("UPI ID").fill("test@bank");
  await qr.getByLabel("Payee name").fill("Test");
  const qrDownload = page.waitForEvent("download");
  await qr.getByRole("button", { name: "Download PNG" }).click();
  assert.equal((await qrDownload).suggestedFilename(), "qr-code.png");
  const svgDownload = page.waitForEvent("download");
  await qr.getByRole("button", { name: "Download SVG" }).click();
  assert.equal((await svgDownload).suggestedFilename(), "qr-code.svg");
  await page.keyboard.press("Escape");
  await qr.waitFor({ state: "hidden" });

  const pdf = await PDFDocument.create();
  const sheet = pdf.addPage([500, 700]);
  for (let i = 0; i < 1800; i++) sheet.drawRectangle({ x: i % 480, y: i % 680, width: 4, height: 4, color: rgb((i % 7) / 7, .3, .4) });
  const bytes = Buffer.from(await pdf.save({ useObjectStreams: false }));
  await page.goto(base);
  await page.locator(".intake-select input").setInputFiles({ name: "intake.pdf", mimeType: "application/pdf", buffer: bytes });
  await page.getByRole("button", { name: "Compress PDF < 200 KB" }).click();
  await page.locator(".file-list li").filter({ hasText: "intake.pdf" }).waitFor();
  await page.getByRole("button", { name: "20 KB" }).click();
  const pdfDownload = page.waitForEvent("download", { timeout: 120000 });
  await page.getByRole("button", { name: "Process PDF" }).click();
  const compressed = await readFile(await (await pdfDownload).path());
  assert.ok(compressed.length <= 20 * 1024, "PDF meets target");
  assert.equal((await PDFDocument.load(compressed)).getPageCount(), 1);

  await page.goto(base + "/photo-signature?tool=compress");
  const imageData = await page.evaluate(() => {
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512;
    const context = canvas.getContext("2d");
    const pixels = context.createImageData(512, 512);
    for (let i = 0; i < pixels.data.length; i++) pixels.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.locator("#image-file").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from(imageData, "base64") });
  await page.getByRole("button", { name: "20 KB" }).click();
  const imageDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download image" }).click();
  assert.ok((await readFile(await (await imageDownload).path())).length <= 20 * 1024);

  await page.goto(base + "/calculators?tool=exam-age#exam-age");
  const age = page.locator("#exam-age");
  await age.getByLabel("Date of birth").fill("2000-02-29");
  await age.getByLabel("Cut-off date").fill("2025-02-28");
  await age.getByLabel("Minimum age (years)").fill("21");
  await age.getByLabel("Maximum age (years)").fill("30");
  await age.getByRole("button", { name: "Check eligibility" }).click();
  assert.match(await age.getByRole("status").textContent(), /25 years, 0 months, 0 days/);

  await page.goto(base + "/scholarships");
  await page.getByRole("button", { name: "Bookmark / Track" }).first().click();
  await page.reload();
  await page.getByLabel("Bookmarked only").check();
  assert.equal(await page.locator(".listing-table tbody tr").count(), 1);
  await page.goto(base + "/productivity");
  await page.getByLabel("New task").fill("Review notes");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.reload();
  await page.getByText("Review notes").waitFor();
  assert.deepEqual(errors, []);
  console.log("Responsive, export and interaction checks passed.");
} finally {
  await browser?.close();
  server.kill();
}
