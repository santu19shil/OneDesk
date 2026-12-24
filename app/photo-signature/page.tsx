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

  const processImage = useCallback(
    async (): Promise<Blob | null> => {
      if (!state.file) return null;

      const img = new Image();
      const url = URL.createObjectURL(state.file);

      img.onload = async () => {
        URL.revokeObjectURL(url);

        // Apply EXIF orientation
        let width = img.width;
        let height = img.height;

        // Simple orientation handling
        if (width < height) {
          // portrait - swap
          [width, height] = [height, width];
        }

        // Apply rotation
        const rotatedWidth = state.rotation !== 0 ? height : width;
        const rotatedHeight = state.rotation !== 0 ? width : height;

        // Set up canvas
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          setState({ ...state, error: "Could not get canvas context" });
          return;
        }

        // Calculate final dimensions based on tool and preset
        let finalWidth = rotatedWidth;
        let finalHeight = rotatedHeight;

        if (state.tool === "resizer") {
          finalWidth = state.dimensions.width;
          finalHeight = state.dimensions.height;
        } else if (state.tool === "crop") {
          finalWidth = state.crop.width;
          finalHeight = state.crop.height;
        } else if (state.tool === "compress") {
          finalWidth = width;
          finalHeight = height;
        }

        // Set canvas size
        canvas.width = finalWidth;
        canvas.height = finalHeight;

        // Draw image with orientation correction
        if (state.rotation === 90) {
          ctx?.rotate((90 * Math.PI) / 180);
          ctx?.drawImage(img, 0, -height);
        } else if (rotation === -90) {
          ctx?.rotate((-90 * Math.PI) / 180);
          ctx?.drawImage(img, -width, 0);
        } else if (rotation === 180) {
          ctx?.rotate((180 * Math.PI) / 180);
          ctx?.drawImage(img, -width, -height);
        } else {
          ctx?.drawImage(img, 0, 0, finalWidth, finalHeight);
        }

        // Export based on tool
        let blob: Blob | null = null;

        if (state.tool === "compress" || state.tool === "resizer") {
          const format = state.preset?.fileFormat === "jpg" || state.preset?.fileFormat === "jpeg"
            ? "image/jpeg"
            : state.preset?.fileFormat === "png"
              ? "image/png"
              : "image/jpeg";
          const quality = state.preset?.quality !== undefined
            ? state.preset.quality / 100
            : state.quality;

          blob = await new Promise<Blob>((resolve) => {
            canvas.toBlob(
              (b) => resolve(b),
              format,
              quality
            );
          });
        } else if (state.tool === "pdf") {
          // Convert to PDF using pdf-lib
          // This would need pdf-lib integration
          blob = null;
        } else {
          // Default: PNG export
          blob = await new Promise<Blob>((resolve) => {
            canvas.toBlob(
              (b) => resolve(b),
              "image/png",
              1
            );
          });
        }

        setState({ ...state, error: null });
        return blob;
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        setState({ ...state, error: "Failed to load image" });
      };

      img.src = url;
    },
    [state.file, state.tool, state.dimensions, state.rotation, state.crop, state.preset]
  );

  const startProcessing = useCallback(
    async () => {
      setState({ ...state, progress: 0, error: null });
      const result = await processImage();
      if (result) {
        const url = URL.createObjectURL(result);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${state.tool}-output.${state.preset?.fileFormat || "png"}`;
        link.click();
        URL.revokeObjectURL(url);
        setState({ ...state, progress: 100 });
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
                  }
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
                    aria-label="Signature width"
                  />
                  }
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
                    aria-label="Signature height"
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
                    setState({ ...state, preset: { ...state.preset, fileFormat: "jpg" } })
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
                    setState({ ...state, preset: { ...state.preset, fileFormat: "png" } })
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
                    setState({ ...state, preset: { ...state.preset, fileFormat: "webp" } })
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
                }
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
                }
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
                }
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