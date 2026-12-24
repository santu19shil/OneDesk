type LocalFile = Pick<File, "name" | "size" | "type">;

export function validateLocalFile(file: LocalFile, kind: "pdf" | "pdf-image" | "photo") {
  if (file.size <= 0) throw new Error("This file is empty. Choose another file.");
  const formats = kind === "pdf" ? { extensions: /\.pdf$/i, types: ["application/pdf"] } :
    kind === "pdf-image" ? { extensions: /\.(png|jpe?g)$/i, types: ["image/png", "image/jpeg", "image/jpg"] } :
      { extensions: /\.(png|jpe?g|webp)$/i, types: ["image/png", "image/jpeg", "image/jpg", "image/webp"] };
  if (!formats.extensions.test(file.name) || (file.type && file.type !== "application/octet-stream" && !formats.types.includes(file.type.toLowerCase())))
    throw new Error(kind === "pdf" ? "Choose a PDF file." : kind === "pdf-image" ? "Choose a PNG or JPEG image." : "Choose a JPEG, PNG or WebP image.");
  if (kind !== "pdf" && file.size > 20 * 1024 * 1024) throw new Error("Images must be 20 MB or smaller.");
}
