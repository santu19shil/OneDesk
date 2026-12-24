import { copyFile, cp, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const packageRoot = dirname(require.resolve("pdfjs-dist/package.json"));
const destination = new URL("../public/", import.meta.url);
await mkdir(destination, { recursive: true });
await copyFile(join(packageRoot, "legacy", "build", "pdf.worker.min.mjs"), new URL("pdf.worker.min.mjs", destination));
await copyFile(join(packageRoot, "LICENSE"), new URL("pdfjs-LICENSE.txt", destination));
for (const folder of ["standard_fonts", "cmaps", "wasm"]) {
  await cp(join(packageRoot, folder), new URL("pdfjs/" + folder + "/", destination), { recursive: true });
}

// Serve OCR code and language data from the same origin. No CDN is used.
const ocr = new URL("ocr/", destination);
await mkdir(ocr, { recursive: true });
const workerRoot = dirname(require.resolve("tesseract.js/package.json"));
const coreRoot = dirname(require.resolve("tesseract.js-core/package.json"));
await copyFile(join(workerRoot, "dist", "worker.min.js"), new URL("worker.min.js", ocr));
await copyFile(join(workerRoot, "dist", "worker.min.js.LICENSE.txt"), new URL("worker.LICENSE.txt", ocr));
await copyFile(join(coreRoot, "tesseract-core-lstm.wasm.js"), new URL("core-lstm.js", ocr));
await copyFile(join(coreRoot, "LICENSE"), new URL("core.LICENSE.txt", ocr));
for (const lang of ["eng", "hin"]) {
  const root = dirname(require.resolve("@tesseract.js-data/" + lang + "/package.json"));
  await copyFile(join(root, "4.0.0_best_int", lang + ".traineddata.gz"), new URL(lang + ".traineddata.gz", ocr));
}
