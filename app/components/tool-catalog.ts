import { Files, Image, Calculator, FilePenLine, ListTodo, FilePlus, ScanFace, PenLine, CalendarDays, QrCode, ScanLine, Printer, PaintBucket, LayoutGrid, TextCursorInput } from "lucide-react";

export const groups = ["PDF & Docs", "Exam & Photo", "Print & ID", "Calculators & Everyday"] as const;

export const tools = [
  { code: "PDF", href: "/pdf-tools", title: "PDF Tools", description: "Merge, split, rotate, compress and edit PDF pages.", formats: ["PDF"], group: groups[0], icon: Files, keywords: "watermark extract delete images page numbers" },
  { code: "SCAN", href: "/document-scanner", title: "Smart Document Scanner", description: "Capture, crop and enhance pages for PDF or image export.", formats: ["PDF", "JPG", "PNG"], group: groups[0], icon: ScanLine, keywords: "camera scan perspective crop" },
  { code: "DOC", href: "/documents", title: "Documents", description: "Edit letters, applications, certificates and resume templates.", formats: ["PDF", "TXT"], group: groups[0], icon: FilePenLine, keywords: "resume letter certificate application" },
  { code: "TEXT", href: "/text-files", title: "File & Text Utilities", description: "Clean text, count words, make checklists and rename files.", formats: ["TXT", "ZIP"], group: groups[0], icon: TextCursorInput, keywords: "unicode hindi rename batch" },
  { code: "PHOTO", href: "/photo-signature", title: "Photo & Signature", description: "Crop, resize and compress application photos and signatures.", formats: ["JPG", "PNG", "WEBP"], group: groups[1], icon: Image, keywords: "passport upsc ssc signature resize" },
  { code: "BG", href: "/background-studio", title: "Bulk Photo Background Studio", description: "Replace photo backgrounds and export edited images in batches.", formats: ["JPG", "PNG", "ZIP"], group: groups[1], icon: PaintBucket, keywords: "background batch" },
  { code: "ID", href: "/id-card-studio", title: "ID Card Layout Studio", description: "Design front and back cards for your organization.", formats: ["PDF", "JPG", "PNG"], group: groups[2], icon: LayoutGrid, keywords: "staff badge card" },
  { code: "SHEET", href: "/mixed-photo-sheets", title: "Mixed Customer Photo Sheet Maker", description: "Arrange photos for multiple customers on printable sheets.", formats: ["PDF", "JPG", "PNG"], group: groups[2], icon: LayoutGrid, keywords: "passport a4 print sheet" },
  { code: "PRINT", href: "/print-studio", title: "Universal Print Studio", description: "Preview print layouts, arrange pages and export PDF sheets.", formats: ["PDF", "JPG", "TXT"], group: groups[2], icon: Printer, keywords: "booklet printer pages per sheet" },
  { code: "BILL", href: "/print-job", title: "Print Job Calculator", description: "Estimate printing charges and prepare itemized customer bills.", formats: ["NUM", "PDF"], group: groups[2], icon: Printer, keywords: "billing receipt paper cost" },
  { code: "NUM", href: "/calculators", title: "Calculators", description: "Calculate percentages, ages, dates, GST and loan payments.", formats: ["NUM"], group: groups[3], icon: Calculator, keywords: "age cut-off exam emi salary cgpa" },
  { code: "QR", href: "/qr", title: "QR Code Generator", description: "Create and download QR codes for text, links and UPI.", formats: ["PNG", "SVG"], group: groups[3], icon: QrCode, keywords: "qr payment" },
  { code: "PLAN", href: "/productivity", title: "Productivity", description: "Organize tasks, habits, projects, notes and focus sessions.", formats: ["LOCAL"], group: groups[3], icon: ListTodo, keywords: "planner timer notes" },
] as const;

export const quickActions = [
  { title: "Merge PDF", href: "/pdf-tools?tool=merge", icon: FilePlus },
  { title: "Split PDF", href: "/pdf-tools?tool=split", icon: Files },
  { title: "Rotate PDF", href: "/pdf-tools?tool=rotate", icon: Files },
  { title: "Images to PDF", href: "/pdf-tools?tool=image", icon: Image },
  { title: "Passport Photo", href: "/photo-signature?tool=passport", icon: ScanFace },
  { title: "Signature Resizer", href: "/photo-signature?tool=signature", icon: PenLine },
  { title: "Cut-Off Age Calculator", href: "/calculators#exam-age", icon: CalendarDays },
] as const;

export const presetActions = [
  { title: "Signature 10–20 KB", href: "/photo-signature?tool=signature&target=20", icon: PenLine },
  { title: "PDF Compress < 200 KB", href: "/pdf-tools?tool=compress&target=200", icon: FilePlus },
  { title: "Cut-Off Age Calculator", href: "/calculators#exam-age", icon: CalendarDays },
] as const;

export function searchTools(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...tools];
  const matches = tools.filter(tool => [tool.title, tool.description, tool.group, tool.keywords].join(" ").toLowerCase().includes(normalized));
  const actions = [...quickActions, ...presetActions].filter(action => action.title.toLowerCase().includes(normalized));
  return [...new Map([...actions, ...matches].map(tool => [tool.href, tool])).values()];
}
