"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Input } from "@/components/u/ui/input";
import { Card } from "@/components/u/ui/card";
import { useState, useRef, useCallback } from "react";
import { PDFDocument, rgb, degrees } from "pdf-lib";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ACCEPTED_TYPES = ["application/pdf"];

export default function PdfToolsPage() {
  const [state, setState] = useState<ToolState>({
    activeTool: "merge",
    files: [],
    progress: 0,
    rotateDirection: "right",
    error: null,
  });

  const setActiveTool = useCallback((toolId: string) => {
    setState({ ...state, activeTool: toolId, files: [], progress: 0, error: null });
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, toolId: string) => {
      const files = Array.from(e.target.files ?? []);
      if (!files.length) return;

      const validFiles = files.filter(
        (f) => ACCEPTED_TYPES.includes(f.type) || f.name.endsWith(".pdf")
      );

      if (validFiles.some((f) => f.size > MAX_FILE_SIZE)) {
        alert(`File exceeds 50MB limit.`);
        return;
      }

      setState({
        ...state,
        files: [
          ...state.files.filter((f) => f.toolId !== toolId),
          ...validFiles.map((f) => ({ file: f, toolId })),
        ],
        progress: 0,
        error: null,
      });
    },
    []
  );

  const resetTool = useCallback(() => {
    setState({
      ...state,
      files: [],
      progress: 0,
      error: null,
    });
  }, []);

  const processTools = useCallback(async () => {
    for (const item of state.files) {
      try {
        const arrayBuffer = await item.file.arrayBuffer();
        let resultPdf: PDFDocument | null = null;

        switch (item.toolId) {
          case "merge": {
            if (state.files.length < 2) {
              alert("Please select at least 2 PDF files to merge.");
              return;
            }
            const mergePdfDoc = await PDFDocument.load(arrayBuffer);

            for (const other of state.files.filter((f) => f !== item)) {
              const otherDoc = await PDFDocument.load(await other.file.arrayBuffer());
              const copied = await mergePdfDoc.copyPages(otherDoc, otherDoc.getPageIndices());
              copied.forEach((page) => mergePdfDoc.addPage(page));
            }

            const mergeBytes = await mergePdfDoc.save();
            const mergeUrl = URL.createObjectURL(new Blob([new Uint8Array(mergeBytes)], { type: "application/pdf" }));
            const mergeLink = document.createElement("a");
            mergeLink.href = mergeUrl;
            mergeLink.download = "merged.pdf";
            mergeLink.click();
            URL.revokeObjectURL(mergeUrl);
            break;
          }

          case "split":
            const splitPdfDoc = await PDFDocument.load(arrayBuffer);
            const pages = splitPdfDoc.getPages();
            // Split into individual pages - download each as separate
            for (let i = 0; i < pages.length; i++) {
              const newPdf = await PDFDocument.create();
              const [page] = await newPdf.copyPages(splitPdfDoc, [i]);
              newPdf.addPage(page);
              const bytes = await newPdf.save();
              const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
              const link = document.createElement("a");
              link.href = url;
              link.download = `${item.file.name.split(".")[0]}_page_${i + 1}.pdf`;
              link.click();
              URL.revokeObjectURL(url);
            }
            break;

          case "rotate":
            const rotatePdfDoc = await PDFDocument.load(arrayBuffer);
            const rotatePage = rotatePdfDoc.getPages()[0];
            rotatePage.setRotation(degrees(90));
            const rotateBytes = await rotatePdfDoc.save();
            const rotateUrl = URL.createObjectURL(new Blob([new Uint8Array(rotateBytes)], { type: "application/pdf" }));
            const rotateLink = document.createElement("a");
            rotateLink.href = rotateUrl;
            rotateLink.download = "rotated.pdf";
            rotateLink.click();
            URL.revokeObjectURL(rotateUrl);
            break;

          case "compress":
            const compressPdfDoc = await PDFDocument.load(arrayBuffer);
            const compressBytes = await compressPdfDoc.save();
            const compressUrl = URL.createObjectURL(new Blob([new Uint8Array(compressBytes)], { type: "application/pdf" }));
            const compressLink = document.createElement("a");
            compressLink.href = compressUrl;
            compressLink.download = "compressed.pdf";
            compressLink.click();
            URL.revokeObjectURL(compressUrl);
            break;

          case "extract":
            const extractPdfDoc = await PDFDocument.load(arrayBuffer);
            const extractPage = extractPdfDoc.getPages()[0];
            const extractBytes = await extractPdfDoc.save();
            const extractUrl = URL.createObjectURL(new Blob([new Uint8Array(extractBytes)], { type: "application/pdf" }));
            const extractLink = document.createElement("a");
            extractLink.href = extractUrl;
            extractLink.download = "extracted.pdf";
            extractLink.click();
            URL.revokeObjectURL(extractUrl);
            break;

          case "delete":
            const deletePdfDoc = await PDFDocument.load(arrayBuffer);
            const pagesToKeep = state.files
              .filter((f) => f.toolId === "delete")
              .map((f) => f.index!)
              .filter((i) => i !== -1);
            // Remove pages at the kept indices (in reverse order to avoid index shifting)
            const pagesToRemove = [...pagesToKeep].sort((a, b) => b - a);
            pagesToRemove.forEach((idx) => delete deletePdfDoc.getPages()[idx]);
            const deleteBytes = await deletePdfDoc.save();
            const deleteUrl = URL.createObjectURL(new Blob([new Uint8Array(deleteBytes)], { type: "application/pdf" }));
            const deleteLink = document.createElement("a");
            deleteLink.href = deleteUrl;
            deleteLink.download = "deleted.pdf";
            deleteLink.click();
            URL.revokeObjectURL(deleteUrl);
            break;

          case "number":
            const numberPdfDoc = await PDFDocument.load(arrayBuffer);
            const pagesNum = numberPdfDoc.getPages();
            pagesNum.forEach((page, idx) => {
              page.drawText(`${idx + 1}`, {
                x: 50,
                y: 750,
                size: 12,
                color: rgb(0, 0, 0),
              });
            });
            const numberBytes = await numberPdfDoc.save();
            const numberUrl = URL.createObjectURL(new Blob([new Uint8Array(numberBytes)], { type: "application/pdf" }));
            const numberLink = document.createElement("a");
            numberLink.href = numberUrl;
            numberLink.download = "numbered.pdf";
            numberLink.click();
            URL.revokeObjectURL(numberUrl);
            break;

          case "watermark":
            const watermarkPdfDoc = await PDFDocument.load(arrayBuffer);
            const watermarkPage = watermarkPdfDoc.addPage([612, 792]);
            watermarkPage.drawText("CONFIDENTIAL", {
              x: 200,
              y: 400,
              size: 120,
              color: rgb(1, 0, 0),
              opacity: 0.3,
              rotate: degrees(45),
            });
            const watermarkBytes = await watermarkPdfDoc.save();
            const watermarkUrl = URL.createObjectURL(new Blob([new Uint8Array(watermarkBytes)], { type: "application/pdf" }));
            const watermarkLink = document.createElement("a");
            watermarkLink.href = watermarkUrl;
            watermarkLink.download = "watermarked.pdf";
            watermarkLink.click();
            URL.revokeObjectURL(watermarkUrl);
            break;

          case "form":
            const formPdfDoc = await PDFDocument.load(arrayBuffer);
            const form = formPdfDoc.getForm();
            form.getTextField("fullname").setText("Entered text");
            const formBytes = await formPdfDoc.save();
            const formUrl = URL.createObjectURL(new Blob([new Uint8Array(formBytes)], { type: "application/pdf" }));
            const formLink = document.createElement("a");
            formLink.href = formUrl;
            formLink.download = "filled.pdf";
            formLink.click();
            URL.revokeObjectURL(formUrl);
            break;

          case "metadata":
            const metaPdfDoc = await PDFDocument.load(arrayBuffer);
            metaPdfDoc.setTitle("Updated Title");
            metaPdfDoc.setAuthor("OneDesk");
            const metaBytes = await metaPdfDoc.save();
            const metaUrl = URL.createObjectURL(new Blob([new Uint8Array(metaBytes)], { type: "application/pdf" }));
            const metaLink = document.createElement("a");
            metaLink.href = metaUrl;
            metaLink.download = "metadata-updated.pdf";
            metaLink.click();
            URL.revokeObjectURL(metaUrl);
            break;
        }
      } catch (err) {
        console.error(`Error processing ${item.toolId}:`, err);
      }
    }
    resetTool();
  }, [state, resetTool]);

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">PDF Tools</h1>
        <p className="text-muted-foreground mb-8">
          Process PDF documents entirely in your browser. Your files are never uploaded to a server.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Merge PDF */}
          <Card key="merge" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">Merge PDF</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Combine multiple PDF files into one
              </p>
              <Input
                type="file"
                accept=".pdf"
                multiple
                className="w-full mb-3"
                onChange={(e) => handleFileSelect(e, "merge")}
                disabled={state.activeTool !== "merge"}
                aria-label="Select PDF files to merge"
              />
              {state.files.some((f) => f.toolId === "merge") && (
                <div className="text-xs text-muted-foreground mb-3">
                  {state.files.filter((f) => f.toolId === "merge").length} file(s) selected
                </div>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => processTools()}
                disabled={state.files.length < 2 || state.activeTool !== "merge"}
              >
                Merge PDF
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTool("split")}
                disabled={state.activeTool !== "merge"}
              >
                Split
              </Button>
              {state.error && (
                <p className="text-xs text-destructive mt-2">An error occurred during processing.</p>
              )}
            </div>
          </Card>

          {/* Split PDF */}
          <Card key="split" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">Split PDF</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Extract specific pages from a PDF
              </p>
              <Input
                type="file"
                accept=".pdf"
                multiple
                className="w-full mb-3"
                onChange={(e) => handleFileSelect(e, "split")}
                disabled={state.activeTool !== "split"}
                aria-label="Select PDF files to split"
              />
              {state.files.some((f) => f.toolId === "split") && (
                <div className="text-xs text-muted-foreground mb-3">
                  {state.files.filter((f) => f.toolId === "split").length} file(s) selected
                </div>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => processTools()}
                disabled={state.files.length === 0 || state.activeTool !== "split"}
              >
                Split PDF
              </Button>
            </div>
          </Card>

          {/* Rotate PDF */}
          <Card key="rotate" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">Rotate PDF</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Rotate PDF pages left or right
              </p>
              <Input
                type="file"
                accept=".pdf"
                className="w-full mb-3"
                onChange={(e) => handleFileSelect(e, "rotate")}
                disabled={state.activeTool !== "rotate"}
                aria-label="Select PDF file to rotate"
              />
              {state.files.some((f) => f.toolId === "rotate") && (
                <div className="text-xs text-muted-foreground mb-3">
                  {state.files.filter((f) => f.toolId === "rotate").length} file(s) selected
                </div>
              )}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    state.rotateDirection === "left" && "bg-primary text-primary-foreground",
                    state.rotateDirection !== "left" && "hover:bg-primary/10 hover:text-primary",
                    "disabled:opacity-50 disabled:pointer-events-none"
                  )}
                  onClick={() => setState({ ...state, rotateDirection: "left" })}
                  aria-label="Rotate left"
                >
                  Left
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    state.rotateDirection === "right" && "bg-primary text-primary-foreground",
                    state.rotateDirection !== "right" && "hover:bg-primary/10 hover:text-primary",
                    "disabled:opacity-50 disabled:pointer-events-none"
                  )}
                  onClick={() => setState({ ...state, rotateDirection: "right" })}
                  aria-label="Rotate right"
                >
                  Right
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    state.rotateDirection === "reset" && "bg-secondary text-secondary-foreground",
                    state.rotateDirection !== "reset" && "hover:bg-secondary/10 hover:text-secondary",
                    "disabled:opacity-50 disabled:pointer-events-none"
                  )}
                  onClick={() => setState({ ...state, rotateDirection: "reset" })}
                  aria-label="Reset rotation"
                >
                  Reset
                </button>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => processTools()}
                disabled={state.files.length === 0 || state.activeTool !== "rotate"}
              >
                Apply Rotation
              </Button>
            </div>
          </Card>

          {/* Compress PDF */}
          <Card key="compress" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">Compress PDF</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Reduce PDF file size
              </p>
              <Input
                type="file"
                accept=".pdf"
                className="w-full mb-3"
                onChange={(e) => handleFileSelect(e, "compress")}
                disabled={state.activeTool !== "compress"}
                aria-label="Select PDF file to compress"
              />
              {state.files.some((f) => f.toolId === "compress") && (
                <div className="text-xs text-muted-foreground mb-3">
                  {state.files.filter((f) => f.toolId === "compress").length} file(s) selected
                </div>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => processTools()}
                disabled={state.files.length === 0 || state.activeTool !== "compress"}
              >
                Compress PDF
              </Button>
            </div>
          </Card>
        </div>

        {/* Additional tools row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {/* PDF to JPG */}
          <Card key="pdf-to-jpg" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">PDF to JPG</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Convert PDF pages to JPG images
              </p>
              <Input
                type="file"
                accept=".pdf"
                className="w-full mb-3"
                disabled
                aria-label="Select PDF to convert to JPG"
              />
              <Button variant="outline" size="sm" disabled>
                Convert to JPG
              </Button>
            </div>
          </Card>

          {/* PDF to PNG */}
          <Card key="pdf-to-png" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">PDF to PNG</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Convert PDF pages to PNG images
              </p>
              <Input
                type="file"
                accept=".pdf"
                className="w-full mb-3"
                disabled
                aria-label="Select PDF to convert to PNG"
              />
              <Button variant="outline" size="sm" disabled>
                Convert to PNG
              </Button>
            </div>
          </Card>

          {/* JPG to PDF */}
          <Card key="jpg-to-pdf" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">JPG to PDF</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Convert JPG images to PDF
              </p>
              <Input
                type="file"
                accept="image/*"
                className="w-full mb-3"
                disabled
                aria-label="Select JPG to convert to PDF"
              />
              <Button variant="outline" size="sm" disabled>
                Convert to PDF
              </Button>
            </div>
          </Card>

          {/* PNG to PDF */}
          <Card key="png-to-pdf" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">PNG to PDF</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Convert PNG images to PDF
              </p>
              <Input
                type="file"
                accept="image/png"
                className="w-full mb-3"
                disabled
                aria-label="Select PNG to convert to PDF"
              />
              <Button variant="outline" size="sm" disabled>
                Convert to PDF
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}

interface ToolState {
  activeTool: string;
  files: Array<{ file: File; toolId: string; index?: number }>;
  progress: number;
  error: string | null;
  rotateDirection: "left" | "right" | "reset";
}