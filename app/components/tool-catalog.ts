import { Files, Image, Calculator, FilePenLine, ListTodo, FilePlus, ScanFace, PenLine, CalendarDays, QrCode, ScanLine, Printer, PaintBucket, LayoutGrid, TextCursorInput } from "lucide-react";

export const groups = ["PDF & Docs", "Exam & Photo", "Print & ID", "Calculators & Everyday"] as const;

export const tools = [
  { code: "UTIL-01", href: "/pdf-tools", title: "PDF Tools", description: "Merge, split, compress PDF files", formats: ["PDF"], group: groups[0], icon: Files, keywords: "merge split compress" },
  { code: "UTIL-02", href: "/photo-signature", title: "Photo & Signature", description: "Resize photos and signatures for applications", formats: ["JPG", "PNG"], group: groups[1], icon: Image, keywords: "photo signature resize" },
  { code: "UTIL-03", href: "/documents", title: "Documents", description: "Create resumes and letters", formats: ["TXT"], group: groups[2], icon: FilePenLine, keywords: "resume letter document" },
  { code: "UTIL-04", href: "/calculators", title: "Calculators", description: "Calculate age, percentages and dates", formats: ["NUM"], group: groups[3], icon: Calculator, keywords: "age percentage date" },
  { code: "UTIL-04", href: "/calculators", title: "Cut-Off Age Calculator", description: "Calculate age against exam cut-off dates", formats: ["NUM"], group: groups[3], icon: CalendarDays, keywords: "age cut-off exam" },
  { code: "UTIL-04", href: "/calculators", title: "Print Job Calculator", description: "Calculate print job cost per page", formats: ["NUM"], group: groups[3], icon: Calculator, keywords: "print cost per page" },
  { code: "UTIL-04", href: "/qr", title: "QR Code Generator", description: "Create downloadable QR codes", formats: ["PNG", "SVG"], group: groups[3], icon: QrCode, keywords: "qr code link text" },
  { code: "UTIL-04", href: "/print-studio", title: "A4 ID & Photo Print", description: "Place ID cards/photos on A4 sheet and print", formats: ["PDF"], group: groups[2], icon: Printer, keywords: "a4 id photo print layout print" },
  { code: "UTIL-01", href: "/pdf-tools", title: "Merge PDF", description: "Merge multiple PDF files into one", formats: ["PDF"], group: groups[0], icon: Files, keywords: "merge pdf" },
  { code: "UTIL-02", href: "/photo-signature", title: "Split & Rotate PDF", description: "Split and rotate PDF pages", formats: ["PDF"], group: groups[0], icon: Image, keywords: "split rotate pdf" },
  { code: "UTIL-03", href: "/pdf-tools", title: "Compress PDF", description: "Compress PDF to target size", formats: ["PDF"], group: groups[0], icon: Files, keywords: "compress pdf" },
  { code: "UTIL-03", href: "/pdf-tools", title: "Images to PDF", description: "Convert images to PDF format", formats: ["PDF"], group: groups[0], icon: Image, keywords: "image to pdf" },
  { code: "UTIL-01", href: "/pdf-tools", title: "Rotate PDF", description: "Rotate PDF pages left or right", formats: ["PDF"], group: groups[0], icon: Image, keywords: "rotate pdf" },
  { code: "UTIL-03", href: "/documents", title: "Letters", description: "Create resignation, leave and consent letters", formats: ["TXT"], group: groups[2], icon: FilePenLine, keywords: "resignation leave consent letter" },
  { code: "UTIL-02", href: "/photo-signature", title: "Exam Photo & Signature", description: "Resize photos 20-50 KB and signatures 10-20 KB", formats: ["JPG", "PNG"], group: groups[1], icon: Image, keywords: "passport signature upsc ssc" },
  { code: "UTIL-01", href: "/id-card-studio", title: "A4 ID & Photo Print", description: "Place ID cards/photos on A4 sheet", formats: ["PDF"], group: groups[2], icon: LayoutGrid, keywords: "a4 id card photo print" },
  { code: "UTIL-08", href: "/qr", title: "QR Code Generator", description: "Generate QR codes for links and text", formats: ["PNG", "SVG"], group: groups[3], icon: QrCode, keywords: "qr code link text payment" },
] as const;

export const quickActions = [
  { title: "Merge PDF", href: "/pdf-tools?tool=merge", icon: FilePlus },
  { title: "Split & Rotate PDF", href: "/photo-signature?tool=rotate", icon: Image },
  { title: "Compress PDF", href: "/pdf-tools?tool=compress", icon: FilePlus },
  { title: "Images to PDF", href: "/pdf-tools?tool=image2pdf", icon: Image },
  { title: "Exam Photo & Signature", href: "/photo-signature", icon: Image },
  { title: "A4 ID & Photo Print", href: "/print-studio", icon: Printer },
  { title: "Cut-Off Age Calculator", href: "/calculators?tool=age", icon: CalendarDays },
  { title: "Text & QR", href: "/qr", icon: QrCode },
];

export const presetActions = [
  { title: "PDF Compress < 200 KB", href: "/pdf-tools?tool=compress&target=200", icon: FilePlus },
  { title: "Cut-Off Age Calculator", href: "/calculators?tool=age", icon: CalendarDays },
];

export function searchTools(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...tools];
  const actions = quickActions.filter(action => action.title.toLowerCase().includes(normalized));
  const matches = tools.filter(tool => [tool.title, tool.description, tool.group, tool.keywords].join(" ").toLowerCase().includes(normalized));
  const presets = presetActions.filter(action => action.title.toLowerCase().includes(normalized));
  return [...actions, ...presets, ...matches];
}