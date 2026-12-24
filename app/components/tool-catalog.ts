import { Files, Image, GraduationCap, BriefcaseBusiness, Calculator, FilePenLine, ListTodo, FilePlus, ScanFace, PenLine, CalendarDays } from "lucide-react";

export const groups = ["File & Image Processing", "Career & Education", "Everyday Utilities"] as const;

export const tools = [
  { href: "/pdf-tools", title: "PDF Tools", description: "Merge, split, rotate and edit PDFs.", group: groups[0], icon: Files, keywords: "merge split rotate compress" },
  { href: "/photo-signature", title: "Photo & Signature", description: "Resize photos and prepare signatures.", group: groups[0], icon: Image, keywords: "passport photo signature resize" },
  { href: "/documents", title: "Documents", description: "Create resumes, letters and invoices.", group: groups[0], icon: FilePenLine, keywords: "resume cv letter invoice" },
  { href: "/scholarships", title: "Scholarship Finder", description: "Browse and filter education funding listings.", group: groups[1], icon: GraduationCap, keywords: "scholarships education funding" },
  { href: "/jobs-exams", title: "Exam & Job Search", description: "Browse government jobs and exam listings.", group: groups[1], icon: BriefcaseBusiness, keywords: "jobs exams recruitment" },
  { href: "/calculators", title: "Calculators", description: "Calculate percentages, age and more.", group: groups[2], icon: Calculator, keywords: "age percentage emi date qr text" },
  { href: "/productivity", title: "Productivity", description: "Plan tasks, habits and focus time.", group: groups[2], icon: ListTodo, keywords: "tasks planner timer habits notes" },
] as const;

export const quickActions = [
  { title: "Merge PDF", href: "/pdf-tools?tool=merge", icon: FilePlus },
  { title: "Passport Photo Maker", href: "/photo-signature?tool=passport", icon: ScanFace },
  { title: "Signature Resizer", href: "/photo-signature?tool=signature", icon: PenLine },
  { title: "Age Calculator", href: "/calculators?tool=age", icon: CalendarDays },
] as const;

export function searchTools(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...tools];
  const actions = quickActions.filter(action => action.title.toLowerCase().includes(normalized));
  const matches = tools.filter(tool => [tool.title, tool.description, tool.group, tool.keywords].join(" ").toLowerCase().includes(normalized));
  return [...actions, ...matches];
}
