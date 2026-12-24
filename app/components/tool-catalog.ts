import { Files, Image, Calculator, FilePenLine, ListTodo, FilePlus, ScanFace, PenLine, CalendarDays, QrCode, ScanLine, Printer, PaintBucket, LayoutGrid, TextCursorInput } from "lucide-react";

export const groups = ["PDF & Docs", "Photo & Signature", "Document & Forms", "File & Text Utilities", "Calculators", "QR Generator"] as const;

export const tools = [
  { code: "PDF_MERGE", href: "/pdf-tools", title: "PDF Tools", description: "Merge, split, rotate, compress PDF", formats: ["PDF"], group: groups[0], icon: Files, keywords: "merge split rotate compress" },
  { code: "PDF_COMPRESS", href: "/pdf-tools?tool=compress", title: "Compress PDF", description: "Compress PDF to target KB", formats: ["PDF"], group: groups[0], icon: FilePlus, keywords: "compress target-kb" },
  { code: "PDF_ROTATE", href: "/pdf-tools?tool=rotate", title: "Rotate PDF", description: "Rotate PDF pages left/right", formats: ["PDF"], group: groups[0], icon: Image, keywords: "rotate pages" },
  { code: "PHOTO_SIG", href: "/photo-signature", title: "Photo & Signature", description: "Exam photo & signature resizer", formats: ["JPG", "PNG"], group: groups[1], icon: Image, keywords: "passport signature resize" },
  { code: "SCAN_DOC", href: "/document-scanner", title: "Document Scanner", description: "Crop, enhance, export PDF/JPG", formats: ["PDF", "JPG", "PNG"], group: groups[2], icon: ScanLine, keywords: "crop enhance export" },
  { code: "PHOTO_SHEET", href: "/mixed-photo-sheets", title: "Photo & Print Sheet", description: "Passport photo sheet & A4 layout", formats: ["PDF", "JPG", "PNG"], group: groups[2], icon: LayoutGrid, keywords: "passport a4 sheet layout" },
  { code: "DOCUMENTS", href: "/documents", title: "Documents", description: "Letter, application & resume templates", formats: ["TXT", "PDF"], group: groups[2], icon: FilePenLine, keywords: "letter application resume" },
  { code: "TEXT_UTILS", href: "/text-files", title: "File & Text Utilities", description: "Word/char counter, case converter, batch renamer", formats: ["TXT"], group: groups[3], icon: TextCursorInput, keywords: "counter case rename" },
  { code: "CALC", href: "/calculators", title: "Calculators", description: "Cut-off age, percentage, date diff, GST, EMI", formats: ["NUM"], group: groups[3], icon: Calculator, keywords: "age percentage date gst emi" },
  { code: "QR_CODE", href: "/qr", title: "QR Code Generator", description: "QR codes for text/URL/UPI (modal)", formats: ["PNG", "SVG"], group: groups[3], icon: QrCode, keywords: "qr code link upi payment" },
] as const;

export const quickActions = [
  { title: "Merge PDF", href: "/pdf-tools?tool=merge", icon: FilePlus },
  { title: "Compress PDF", href: "/pdf-tools?tool=compress", icon: FilePlus },
  { title: "Rotate PDF", href: "/pdf-tools?tool=rotate", icon: Image },
  { title: "Exam Photo & Signature", href: "/photo-signature", icon: Image },
  { title: "Document Scanner", href: "/document-scanner", icon: ScanLine },
  { title: "A4 Photo Sheet", href: "/mixed-photo-sheets", icon: LayoutGrid },
  { title: "Document Templates", href: "/documents", icon: FilePenLine },
  { title: "File & Text Utilities", href: "/text-files", icon: TextCursorInput },
  { title: "Cut-Off Age Calculator", href: "/calculators?tool=age", icon: CalendarDays },
  { title: "QR Code Generator", href: "/qr", icon: QrCode },
] as const;

export const presetActions = [
  { title: "PDF Compress < 200 KB", href: "/pdf-tools?tool=compress&target=200", icon: FilePlus },
  { title: "Signature 10–20 KB", href: "/photo-signature?tool=signature&target=20", icon: PenLine },
  { title: "Cut-Off Age Calculator", href: "/calculators?tool=age", icon: CalendarDays },
] as const;

export function searchTools(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...tools];
  const actions = quickActions.filter(action => action.title.toLowerCase().includes(normalized));
  const matches = tools.filter(tool => [tool.title, tool.description, tool.group, tool.keywords].join(" ").toLowerCase().includes(normalized));
  const presets = presetActions.filter(action => action.title.toLowerCase().includes(normalized));
  return [...actions, ...presets, ...matches];
}