import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const port = 3199;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: "ignore" });
let browser;
try {
  for (let i = 0; ; i++) {
    try { if ((await fetch("http://localhost:" + port)).ok) break; } catch {}
    if (i === 60) throw new Error("Server did not start.");
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_BROWSER_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_BROWSER_EXECUTABLE } : {}) });
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://localhost:" + port + "/background-studio");
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas"); c.width = 200; c.height = 260;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, 200, 260);
    ctx.fillStyle = "#d02020"; ctx.fillRect(60, 50, 80, 160);
    return c.toDataURL("image/png").split(",")[1];
  });
  const edgePng = await page.evaluate(() => {
    const c = document.createElement("canvas"); c.width = 200; c.height = 260;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, 200, 260);
    ctx.fillStyle = "#d02020"; ctx.fillRect(0, 50, 80, 160);
    return c.toDataURL("image/png").split(",")[1];
  });
  const transparentPng = await page.evaluate(() => {
    const c = document.createElement("canvas"); c.width = 200; c.height = 260;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#101010"; ctx.fillRect(60, 50, 80, 160);
    return c.toDataURL("image/png").split(",")[1];
  });
  const file = { name: "sample.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") };
  await page.locator(".studio-drop input").setInputFiles([
    file,
    { name: "edge.png", mimeType: "image/png", buffer: Buffer.from(edgePng, "base64") },
    { name: "transparent.png", mimeType: "image/png", buffer: Buffer.from(transparentPng, "base64") },
  ]);
  await page.getByRole("button", { name: "Process all" }).click();
  await page.waitForFunction(() => [...document.querySelectorAll(".studio-photo-item small")].filter(el => el.textContent === "Ready").length === 3);
  await page.getByLabel("Background color").selectOption("#2874bc");
  const canvas = page.locator(".studio-brush-surface canvas");
  const pixels = await canvas.evaluate(el => {
    const ctx = el.getContext("2d");
    return [Array.from(ctx.getImageData(5, 5, 1, 1).data), Array.from(ctx.getImageData(100, 130, 1, 1).data)];
  });
  assert.deepEqual(pixels[0], [40, 116, 188, 255], "background replaced");
  assert.deepEqual(pixels[1], [208, 32, 32, 255], "subject retained");
  await page.getByRole("button", { name: /edge.png/ }).click();
  const edgePixel = await canvas.evaluate(el => Array.from(el.getContext("2d").getImageData(40, 130, 1, 1).data));
  assert.deepEqual(edgePixel, [208, 32, 32, 255], "subject touching one edge retained");
  await page.getByRole("button", { name: /transparent.png/ }).click();
  const transparentPixels = await canvas.evaluate(el => {
    const ctx = el.getContext("2d");
    return [Array.from(ctx.getImageData(5, 5, 1, 1).data), Array.from(ctx.getImageData(100, 130, 1, 1).data)];
  });
  assert.deepEqual(transparentPixels[0], [40, 116, 188, 255], "transparent background replaced");
  assert.deepEqual(transparentPixels[1], [16, 16, 16, 255], "dark subject retained");
  await page.getByRole("button", { name: /sample.png/ }).click();
  await page.getByRole("combobox").filter({ has: page.locator('option[value="png"]') }).selectOption("png");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download selected" }).click();
  const bytes = await readFile(await (await download).path());
  assert.equal(bytes.subarray(1, 4).toString(), "PNG");
  const zipDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download all ZIP" }).click();
  const zip = await readFile(await (await zipDownload).path());
  assert.equal(zip.subarray(0, 2).toString(), "PK");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "mobile overflow");
  await page.locator(".studio-drop input").setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("invalid image") });
  await page.getByText(/broken.png: This image could not be decoded/).waitFor();
  await page.setViewportSize({ width: 1440, height: 900 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "desktop overflow");
  assert.deepEqual(errors, []);
  console.log("Background replacement, batch PNG/ZIP export and mobile layout passed.");
} finally {
  await browser?.close();
  server.kill();
}
