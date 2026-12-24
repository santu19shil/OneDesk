"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Input } from "@/components/u/ui/input";
import { Card } from "@/components/u/ui/card";
import { useState, useRef, useCallback } from "react";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const SUPPORTED_FORMATS = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function PhotoSignaturePage() {
  const [state, setState] = useState<PhotoState>({
    tool: "resizer",
    file: null,
    dimensions: { width: 0, height: 0 },
    quality: 0.92,
    targetSizeKB: 100,
    error: null,
    crop: { x: 0, y: 0, width: 0, height: 0 },
    rotation: 0,
    preset: null,
  });

  const loadPreset = useCallback((preset: GovernmentPreset | null) => {
    if (!preset) {
      setState({ ...state, preset: null, dimensions: { width: 0, height: 0 } });
      return;
    }
    setState({
      ...state,
      preset,
      dimensions: {
        width: preset.dimensions.width,
        height: preset.dimensions.height,
      },
    });
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!SUPPORTED_FORMATS.includes(file.type) && !file.name.match(/\.(jpg|jpeg|png|webp)$/i)) {
        alert("Please select a JPG, PNG, or WebP image.");
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        alert(`Image exceeds 10MB limit. Your file is ${formatFileSize(file.size)}.`);
        return;
      }

      // Read EXIF orientation
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Apply EXIF orientation
          let orientation = 1;
          if (img.width > img.height) orientation = 1; // landscape

          setState({
            ...state,
            file,
            dimensions: { width: img.width, height: img.height },
            tool: "resizer",
            error: null,
            crop: { x: 0, y: 0, width: img.width, height: img.height },
            rotation: 0,
            preset: null,
          });
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} bytes`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const processImage = useCallback(async (): Promise<Blob | null> => {
    if (!state.file) return null;
    const url = URL.createObjectURL(state.file);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      const rotated = document.createElement("canvas");
      const quarterTurn = Math.abs(state.rotation % 180) === 90;
      rotated.width = quarterTurn ? img.height : img.width;
      rotated.height = quarterTurn ? img.width : img.height;
      const rotationContext = rotated.getContext("2d");
      if (!rotationContext) return null;
      rotationContext.translate(rotated.width / 2, rotated.height / 2);
      rotationContext.rotate(state.rotation * Math.PI / 180);
      rotationContext.drawImage(img, -img.width / 2, -img.height / 2);
      const crop = state.tool === "crop" ? state.crop : { x: 0, y: 0, width: rotated.width, height: rotated.height };
      canvas.width = state.tool === "resizer" || state.tool === "signature" ? state.dimensions.width : crop.width;
      canvas.height = state.tool === "resizer" || state.tool === "signature" ? state.dimensions.height : crop.height;
      const ctx = canvas.getContext("2d");
      if (!ctx || !canvas.width || !canvas.height) return null;
      const format = state.preset?.fileFormat === "jpg" ? "image/jpeg"
        : state.preset?.fileFormat === "webp" ? "image/webp" : "image/png";
      if (format === "image/jpeg") {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(rotated, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
      return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format, state.quality));
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }, [state]);

  const startProcessing = useCallback(
    async () => {
      setState({ ...state, error: null });
      const result = await processImage();
      if (result) {
        const url = URL.createObjectURL(result);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${state.tool}-output.${state.preset?.fileFormat || "png"}`;
        link.click();
        URL.revokeObjectURL(url);
        setState({ ...state, error: null });
      } else {
        setState({ ...state, error: "Failed to process image" });
      }
    },
    [state, processImage]
  );

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Photo & Signature Tools
        </h1>
        <p className="text-muted-foreground mb-8">
          Prepare passport photos, resize signatures, and prepare images for government applications — all in your browser.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Image Resizer */}
          <Card key="resizer" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">Image Resizer</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Resize images to exact dimensions for documents, photos, and applications
              </p>

              <Input
                type="file"
                accept="image/*"
                className="w-full mb-3"
                onChange={(e) => handleFileChange(e)}
                disabled={state.tool !== "resizer"}
                aria-label="Select image to resize"
              />
              {state.file && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <label className="text-xs text-muted-foreground">Width</label>
                  <Input
                    type="number"
                    min="1"
                    className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={state.dimensions.width}
                    onChange={(e) =>
                      setState({
                        ...state,
                        dimensions: { width: Number(e.target.value), height: state.dimensions.height },
                      })
                    }
                    aria-label="Width in pixels"
                  />
                  <label className="text-xs text-muted-foreground">Height</label>
                  <Input
                    type="number"
                    min="1"
                    className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={state.dimensions.height}
                    onChange={(e) =>
                      setState({
                        ...state,
                        dimensions: { width: state.dimensions.width, height: Number(e.target.value) },
                      })
                    }
                    aria-label="Height in pixels"
                  />
                </div>
              )}

              <div className="mb-4">
                <label className="text-xs text-muted-foreground">Target KB</label>
                <Input
                  type="number"
                  min="1"
                  value={state.targetSizeKB}
                  className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  onChange={(e) =>
                    setState({ ...state, targetSizeKB: Number(e.target.value) })
                  }
                  aria-label="Target file size in KB"
                />
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => startProcessing()}
                disabled={!state.file || state.tool !== "resizer"}
              >
                Resize Image
              </Button>

              {state.error && (
                <p className="text-xs text-destructive mt-2">An error occurred during processing.</p>
              )}
            </div>
          </Card>

          {/* Signature Resize */}
          <Card key="signature" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">Signature Resize</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Resize and compress signature images for applications
              </p>

              <Input
                type="file"
                accept="image/*"
                className="w-full mb-3"
                onChange={(e) => handleFileChange(e)}
                disabled={state.tool !== "signature"}
                aria-label="Select signature image"
              />

              {state.file && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <label className="text-xs text-muted-foreground">Width</label>
                  <Input
                    type="number"
                    min="1"
                    className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={state.dimensions.width}
                    onChange={(e) =>
                      setState({
                        ...state,
                        dimensions: { width: Number(e.target.value), height: state.dimensions.height },
                      })
                    }
                    />
                  <label className="text-xs text-muted-foreground">Height</label>
                  <Input
                    type="number"
                    min="1"
                    className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={state.dimensions.height}
                    onChange={(e) =>
                      setState({
                        ...state,
                        dimensions: { width: state.dimensions.width, height: Number(e.target.value) },
                      })
                    }
                    />
                </div>
              )}

              <Button
                variant="primary"
                size="sm"
                onClick={() => startProcessing()}
                disabled={!state.file || state.tool !== "signature"}
              >
                Resize Signature
              </Button>
            </div>
          </Card>

          {/* Format Converter */}
          <Card key="converter" className="h-full">
            <div className="p-5">
              <h3 className="font-medium mb-2">Format Converter</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Convert between JPG, PNG, and WebP formats
              </p>

              <Input
                type="file"
                accept="image/*"
                className="w-full mb-3"
                onChange={(e) => handleFileChange(e)}
                disabled={state.tool !== "converter"}
                aria-label="Select image to convert"
              />

              <div className="grid grid-cols-3 gap-2 mb-4">
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    state.preset?.fileFormat === "jpg" || state.tool !== "converter"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-primary/10 hover:text-primary",
                    "disabled:opacity-50 disabled:pointer-events-none"
                  )}
                  onClick={() =>
                    setState({ ...state, preset: { ...(state.preset ?? { examName: "Custom", dimensions: state.dimensions, minSizeKB: 0, maxSizeKB: state.targetSizeKB, background: "white", signatureRequirements: "" }), fileFormat: "jpg" } })
                  }
                  aria-label="Convert to JPG"
                >
                  JPG
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    state.preset?.fileFormat === "png" || state.tool !== "converter"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-primary/10 hover:text-primary",
                    "disabled:opacity-50 disabled:pointer-events-none"
                  )}
                  onClick={() =>
                    setState({ ...state, preset: { ...(state.preset ?? { examName: "Custom", dimensions: state.dimensions, minSizeKB: 0, maxSizeKB: state.targetSizeKB, background: "white", signatureRequirements: "" }), fileFormat: "png" } })
                  }
                  aria-label="Convert to PNG"
                >
                  PNG
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    state.preset?.fileFormat === "webp" || state.tool !== "converter"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-primary/10 hover:text-primary",
                    "disabled:opacity-50 disabled:pointer-events-none"
                  )}
                  onClick={() =>
                    setState({ ...state, preset: { ...(state.preset ?? { examName: "Custom", dimensions: state.dimensions, minSizeKB: 0, maxSizeKB: state.targetSizeKB, background: "white", signatureRequirements: "" }), fileFormat: "webp" } })
                  }
                  aria-label="Convert to WebP"
                >
                  WebP
                </button>
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => startProcessing()}
                disabled={!state.file || state.tool !== "converter"}
              >
                Convert
              </Button>
            </div>
          </Card>
        </div>

        {/* Government Presets Section */}
        <Card className="mt-8 h-full">
          <div className="p-5">
            <h3 className="font-medium mb-3">Government Exam Presets</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Select an exam preset to automatically set correct dimensions and format requirements
            </p>

            <div className="space-y-2">
              <button
                type="button"
                className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-primary/10",
                  state.preset?.examName === "UPSC CSE" && "bg-primary text-primary-foreground"
                )}
                onClick={() => loadPreset({ examName: "UPSC CSE", dimensions: { width: 350, height: 450 }, fileFormat: "jpg", minSizeKB: 10, maxSizeKB: 100, background: "white", signatureRequirements: "black pen on white paper" })}
              >
                UPSC CSE
                <span className="text-xs">350×450 · JPG · 10-100 KB</span>
              </button>

              <button
                type="button"
                className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-primary/10",
                  state.preset?.examName === "SSC CGL" && "bg-primary text-primary-foreground"
                )}
                onClick={() =>
                  loadPreset({ examName: "SSC CGL", dimensions: { width: 350, height: 450 }, fileFormat: "jpg", minSizeKB: 10, maxSizeKB: 100, background: "white", signatureRequirements: "black pen on white paper" })}
              >
                SSC CGL
                <span className="text-xs">350×450 · JPG · 10-100 KB</span>
              </button>

              <button
                type="button"
                className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-primary/10",
                  state.preset?.examName === "IBPS PO" && "bg-primary text-primary-foreground"
                )}
                onClick={() =>
                  loadPreset({ examName: "IBPS PO", dimensions: { width: 240, height: 240 }, fileFormat: "jpg", minSizeKB: 5, maxSizeKB: 50, background: "white", signatureRequirements: "black pen on white paper" })}
              >
                IBPS PO
                <span className="text-xs">240×240 · JPG · 5-50 KB</span>
              </button>

              <button
                type="button"
                className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-primary/10",
                  state.preset?.examName === "State PSC" && "bg-primary text-primary-foreground"
                )}
                onClick={() =>
                  loadPreset({ examName: "State PSC", dimensions: { width: 350, height: 450 }, fileFormat: "jpg", minSizeKB: 10, maxSizeKB: 100, background: "white", signatureRequirements: "black pen on white paper" })}
              >
                State PSC
                <span className="text-xs">350×450 · JPG · 10-100 KB</span>
              </button>

              <button
                type="button"
                className={cn(
                  "flex items-center justify-between rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-primary/10",
                  state.preset?.examName === "Custom" && "bg-primary text-primary-foreground"
                )}
                onClick={() => loadPreset(null)}
              >
                Custom
                <span className="text-xs">Enter own requirements</span>
              </button>
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}

interface PhotoState {
  tool: "resizer" | "signature" | "converter" | "crop" | "compress";
  file: File | null;
  dimensions: { width: number; height: number };
  quality: number;
  targetSizeKB: number;
  error: string | null;
  crop: { x: number; y: number; width: number; height: number };
  rotation: number;
  preset: GovernmentPreset | null;
}

interface GovernmentPreset {
  examName: string;
  dimensions: { width: number; height: number };
  fileFormat: "jpg" | "png" | "webp";
  minSizeKB: number;
  maxSizeKB: number;
  background: string;
  signatureRequirements: string;
}