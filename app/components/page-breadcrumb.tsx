"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { tools } from "./tool-catalog";

export function PageBreadcrumb() {
  const path = usePathname();
  if (path === "/") return null;
  const title = tools.find(tool => tool.href === path)?.title ??
    ({ "/about": "About", "/privacy": "Privacy", "/terms": "Terms of Use", "/accessibility": "Accessibility", "/scholarships/rag": "Scholarship Finder", "/jobs-exams/rag": "Exam & Job Search" } as Record<string, string>)[path];
  if (!title) return null;
  return <nav className="page-breadcrumb" aria-label="Breadcrumb">
    <Link href="/">Workspace</Link><ChevronRight size={14} aria-hidden="true"/><span aria-current="page">{title}</span>
  </nav>;
}
