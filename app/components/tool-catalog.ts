import { Files, Image, GraduationCap, BriefcaseBusiness, Calculator, FilePenLine, ListTodo, FilePlus, ScanFace, PenLine, CalendarDays, QrCode } from "lucide-react";

export const groups = ["Document, PDF & Image Processing", "Education, Scholarships & Recruitment Portals", "Calculators & Workspace Utilities"] as const;

export const tools = [
  { code: "UTIL-01", href: "/pdf-tools", title: "PDF Tools", description: "Merge, split, rotate and edit PDF documents.", formats: ["PDF", "JPG", "PNG"], group: groups[0], icon: Files, keywords: "merge split rotate compress" },
  { code: "UTIL-02", href: "/photo-signature", title: "Photo & Signature", description: "Resize, crop and convert application photos and signatures.", formats: ["JPG", "PNG", "WEBP"], group: groups[0], icon: Image, keywords: "passport photo signature resize" },
  { code: "UTIL-03", href: "/documents", title: "Documents", description: "Create resumes, letters and invoices.", formats: ["TXT"], group: groups[0], icon: FilePenLine, keywords: "resume cv letter invoice" },
  { code: "UTIL-04", href: "/scholarships", title: "Scholarship Finder", description: "Browse and filter education funding listings.", formats: ["WEB"], group: groups[1], icon: GraduationCap, keywords: "scholarships education funding" },
  { code: "UTIL-05", href: "/jobs-exams", title: "Exam & Job Search", description: "Browse government jobs and exam listings.", formats: ["WEB"], group: groups[1], icon: BriefcaseBusiness, keywords: "jobs exams recruitment" },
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
