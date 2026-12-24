"use client";
import * as React from "react";
import { Button } from "@/components/u/ui/button";

import Link from "next/link";
import { Menu, X, Search, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavLinks {
  href: string;
  label: string;
  title?: string;
}

export const NavLinksList: NavLinks[] = [
  { href: "/", label: "Home" },
  { href: "/pdf-tools", label: "PDF Tools" },
  { href: "/photo-signature", label: "Photo & Signature" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/jobs-exams", label: "Jobs & Exams" },
  { href: "/calculators", label: "Everyday Tools" },
  { href: "/documents", label: "Documents" },
  { href: "/productivity", label: "Productivity" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
];

export const MobileNavLinks: NavLinks[] = [
  { href: "/pdf-tools", label: "PDF Tools" },
  { href: "/photo-signature", label: "Photo & Signature" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/jobs-exams", label: "Jobs & Exams" },
  { href: "/calculators", label: "Everyday Tools" },
  { href: "/documents", label: "Documents" },
  { href: "/productivity", label: "Productivity" },
];

export const Header = () => {
  return (
    <header className="border-b border-border bg-background/80 backdrop-blur-sm shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2"
            aria-label="OneDesk home"
          >
            <Sun className="w-6 h-6" />
            <span className="self-center text-lg font-bold">OneDesk</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <ul className="flex gap-6">
            {NavLinksList.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-foreground hover:text-primary transition-colors"
                  aria-label={link.label}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            Search tools
          </Button>
        </div>
      </div>
    </header>
  );
};

export const MobileHeader = () => {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur-sm shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2"
            aria-label="OneDesk home"
          >
            <Sun className="w-6 h-6" />
            <span className="self-center text-lg font-bold">OneDesk</span>
          </Link>
        </div>

        <button
          onClick={() => setOpen(true)}
          className="p-2"
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <nav
        className={cn(
          "fixed inset-0 right-0 h-full w-72 bg-background border-l border-border shadow-lg transform translate-x-72 transition-transform ease-out",
          open && "translate-x-0"
        )}
      >
        <ul className="flex flex-col h-full p-6 gap-6">
          {MobileNavLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-lg text-foreground hover:text-primary transition-colors"
                aria-label={link.label}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="mt-auto">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
          </li>
        </ul>
      </nav>
    </header>
  );
};