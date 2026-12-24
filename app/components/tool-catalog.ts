import { Files, Image, Calculator, FilePenLine, ListTodo, FilePlus, ScanFace, PenLine, CalendarDays, QrCode, ScanLine, Printer, PaintBucket, LayoutGrid, TextCursorInput, GraduationCap, BriefcaseBusiness } from "lucide-react";

export const groups = ["Document, PDF & Image Processing", "Education, Scholarships & Recruitment Portals", "Calculators & Workspace Utilities"] as const;

export const tools = [
  { code: "UTIL-15", href: "/scholarships", title: "Scholarships", description: "Browse scholarship listings and links to official application portals.", formats: ["WEB"], group: groups[1], icon: GraduationCap, keywords: "education scholarship official" },
  { code: "UTIL-16", href: "/jobs-exams", title: "Jobs & Exams", description: "Find recruitment notices, exam information and official application links.", formats: ["WEB"], group: groups[1], icon: BriefcaseBusiness, keywords: "government recruitment exam jobs" },
  { code: "UTIL-14", href: "/id-card-studio", title: "ID Card Layout Studio", description: "Prepare organization cards with front and back layouts.", formats: ["PDF", "JPG", "PNG"], group: groups[0], icon: LayoutGrid, keywords: "school employee visitor card print badge" },
  { code: "UTIL-13", href: "/text-files", title: "File & Text Utilities", description: "Clean text, make checklists and rename files in batches.", formats: ["TXT", "ZIP"], group: groups[2], icon: TextCursorInput, keywords: "unicode hindi word count character rename checklist" },
  { code: "UTIL-12", href: "/print-studio", title: "Universal Print Studio", description: "Preview, arrange, print and save local documents as PDF.", formats: ["PDF", "JPG", "TXT"], group: groups[0], icon: Printer, keywords: "print printer booklet pages per sheet pdf save layout" },
  { code: "UTIL-09", href: "/print-job", title: "Print Job Calculator", description: "Estimate printing costs, charges and profit.", formats: ["NUM", "PDF"], group: groups[2], icon: Printer, keywords: "print bill pricing paper duplex cost profit" },
  { code: "UTIL-10", href: "/background-studio", title: "Bulk Photo Background Studio", description: "Replace photo backgrounds locally and export batches.", formats: ["JPG", "PNG", "ZIP"], group: groups[0], icon: PaintBucket, keywords: "background remove photo passport batch zip" },
  { code: "UTIL-11", href: "/mixed-photo-sheets", title: "Mixed Customer Photo Sheet Maker", description: "Pack customer photos onto print-ready sheets.", formats: ["PDF", "JPG", "PNG"], group: groups[0], icon: LayoutGrid, keywords: "passport photo print sheet layout 4x6 a4 customer" },
  { code: "UTIL-04", href: "/document-scanner", title: "Smart Document Scanner", description: "Capture, crop, enhance and export document scans locally.", formats: ["PDF", "JPG", "PNG"], group: groups[0], icon: ScanLine, keywords: "scan camera document perspective crop" },
  { code: "UTIL-01", href: "/pdf-tools", title: "PDF Tools", description: "Merge, split, rotate and edit PDF documents.", formats: ["PDF", "JPG", "PNG"], group: groups[0], icon: Files, keywords: "merge split rotate compress" },
  { code: "UTIL-02", href: "/photo-signature", title: "Photo & Signature", description: "Resize, crop and convert application photos and signatures.", formats: ["JPG", "PNG", "WEBP"], group: groups[0], icon: Image, keywords: "passport photo signature resize" },
  { code: "UTIL-03", href: "/documents", title: "Documents", description: "Create resumes, letters and invoices.", formats: ["TXT"], group: groups[0], icon: FilePenLine, keywords: "resume cv letter invoice" },
  { code: "UTIL-06", href: "/calculators", title: "Calculators", description: "Calculate age, percentages, dates and more.", formats: ["NUM"], group: groups[2], icon: Calculator, keywords: "age percentage emi date qr text" },
  { code: "UTIL-07", href: "/productivity", title: "Productivity", description: "Plan tasks, habits and focus time.", formats: ["LOCAL"], group: groups[2], icon: ListTodo, keywords: "tasks planner timer habits notes" },
  { code: "UTIL-08", href: "/qr", title: "QR Code Generator", description: "Create downloadable website, text and payment codes.", formats: ["PNG", "SVG"], group: groups[2], icon: QrCode, keywords: "qr upi barcode" },
] as const;

export const quickActions = [
  { title: "Merge PDF", href: "/pdf-tools?tool=merge", icon: FilePlus },
  { title: "Passport Photo Maker", href: "/photo-signature?tool=passport", icon: ScanFace },
  { title: "Signature Resizer", href: "/photo-signature?tool=signature", icon: PenLine },
  { title: "Age Calculator", href: "/calculators?tool=age", icon: CalendarDays },
] as const;

export const presetActions = [
  { title: "UPSC / SSC Photo 20–50 KB", href: "/photo-signature?tool=passport&target=50&stamp=1", icon: ScanFace },
  { title: "Signature 10–20 KB", href: "/photo-signature?tool=signature&target=20", icon: PenLine },
  { title: "PDF Compress < 200 KB", href: "/pdf-tools?tool=compress&target=200", icon: FilePlus },
  { title: "Cut-Off Age Calculator", href: "/calculators?tool=exam-age#exam-age", icon: CalendarDays },
] as const;

export function searchTools(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...tools];
  const actions = quickActions.filter(action => action.title.toLowerCase().includes(normalized));
  const matches = tools.filter(tool => [tool.title, tool.description, tool.group, tool.keywords].join(" ").toLowerCase().includes(normalized));
  const presets = presetActions.filter(action => action.title.toLowerCase().includes(normalized));
  return [...actions, ...presets, ...matches];
}
