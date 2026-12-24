"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { tools } from "./tool-catalog";

export function PageBreadcrumb() {
  const path = usePathname();
  if (path === "/") return null;
  const title = tools.find(tool => tool.href === path)?.title ??
    (path === "/about" ? "About" : path === "/privacy" ? "Privacy" : path === "/scholarships/rag" ? "Scholarship Finder" : path === "/jobs-exams/rag" ? "Exam & Job Search" : null);
  if (!title) return null;
  return <nav className="page-breadcrumb" aria-label="Breadcrumb">
    <Link href="/">Workspace</Link><ChevronRight size={14} aria-hidden="true"/><span aria-current="page">{title}</span>
  </nav>;
}
