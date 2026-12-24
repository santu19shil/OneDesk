import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const packageRoot = dirname(require.resolve("pdfjs-dist/package.json"));
const destination = new URL("../public/", import.meta.url);
await mkdir(destination, { recursive: true });
await copyFile(join(packageRoot, "build", "pdf.worker.min.mjs"), new URL("pdf.worker.min.mjs", destination));
await copyFile(join(packageRoot, "LICENSE"), new URL("pdfjs-LICENSE.txt", destination));