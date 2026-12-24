"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Menu, X, Search, Sun, Moon } from "lucide-react";

export interface NavLinks {
  href: string;
  label: string;
}

export const NavLinksList: NavLinks[] = [
  { href: "/", label: "PDF Tools" },
  { href: "/photo-signature", label: "Photo & Signature" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/jobs-exams", label: "Jobs & Exams" },
  { href: "/calculators", label: "Calculators" },
  { href: "/documents", label: "Documents" },
  { href: "/productivity", label: "Productivity" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
];

export const Header = () => {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="portal-header fixed top-0 left-0 right-0 z-40 bg-white border-b border-border height-16 flex items-center justify-between px-6">
      <div className="flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2">
          <Sun className="w-5 h-5" />
          <span className="text-xl font-bold tracking-tight">OneDesk</span>
        </Link>
      </div>

      <nav className="hidden md:hidden">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 p-2 rounded-md border border-border hover:bg-primary/10"
          aria-label="Open main menu"
        >
          <Menu className="w-5 h-5"/>
        </button>
      </nav>

      <nav className="hidden md:flex items-center gap-8">
        <ul className="flex gap-6">
          {NavLinksList.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-font hover:text-primary transition-colors"
                aria-label={link.label}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-3">
        <button className="btn-ghost text-sm">
          Search tools
        </button>
      </div>
    </header>

    <nav
      className={cn(
        "fixed inset-0 right-0 h-full w-80 bg-white border-l border-border shadow-lg transform translate-x-80 transition-transform ease-out",
        open && "translate-x-0"
      )}
    >
      <ul className="flex flex-col h-full p-6 gap-6">
        {NavLinksList.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-font hover:text-primary transition-colors text-lg"
              aria-label={link.label}
            >
              {link.label}
            </Link>
          </li>
        )}
        <li className="mt-auto">
          <button
            onClick={() => setOpen(false)}
            className="btn-ghost w-full text-sm"
          >
            Close
          </button>
        </li>
      </ul>
    </nav>
  );
};

export const MobileHeader = () => {
  // Mobile header can be simplified or kept as-is
  return null;
}