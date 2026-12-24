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
  { href: "/calculators", label: "Calculators" },
  { href: "/documents", label: "Documents" },
  { href: "/productivity", label: "Productivity" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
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
          {NavLinksList.map((link) => (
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

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background p-4">
      <h1 className="hidden">OneDesk</h1>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-6">
          One Platform for Everyday Digital Needs
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
          Browser-based tools for PDFs, photos, scholarships, jobs, calculators, and documents —
          all running locally on your device.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <a href="/pdf-tools" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M19 15v2h2v-2h-2zm-2-4h-2v2h2v-2zm0 8h-2v2h2v-2zm-6-4h2v-2H8v2zm4-16v2h2V9H8V7zm4 4v2h4V7h-4zm-4 8v2h2v-2H8v-2zm0 8h2v-2H8v-2zm4-16v2h2V5h-4V3zm4 8h2v2h-2V9zm0 4h2v-2h-2V13zm4-16h2v2h-2V7zm0 4h2v2h-2V11zm4 8h2v2h-2V13z" /></svg>
              <h3 className="font-medium">PDF Tools</h3>
              <p className="text-sm text-muted-foreground mt-1">Merge, split, compress, and convert PDFs</p>
            </div>
          </a>
          <a href="/photo-signature" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Photo & Signature</h3>
              <p className="text-sm text-muted-foreground mt-1">Passport photos, signature resize, background removal</p>
            </div>
          </a>
          <a href="/scholarships" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Scholarships</h3>
              <p className="text-sm text-muted-foreground mt-1">Find and filter scholarships by criteria</p>
            </div>
          </a>
          <a href="/jobs-exams" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Jobs & Exams</h3>
              <p className="text-sm text-muted-foreground mt-1">Government jobs and examination listings</p>
            </div>
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/calculators" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Calculators</h3>
              <p className="text-sm text-muted-foreground mt-1">Percentage, age, date difference, and more</p>
            </div>
          </a>
          <a href="/documents" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Documents</h3>
              <p className="text-sm text-muted-foreground mt-1">Resume, cover letter, and template creation</p>
            </div>
          </a>
          <a href="/productivity" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Productivity</h3>
              <p className="text-sm text-muted-foreground mt-1">Task planner, calendar, notes, and focus tools</p>
            </div>
          </a>
          <a href="/about" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">About</h3>
              <p className="text-sm text-muted-foreground mt-1">Privacy policy and platform information</p>
            </div>
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/pdf-tools" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Popular Tools</h3>
              <p className="text-sm text-muted-foreground mt-1">PDF merge, photo maker, signature resize</p>
            </div>
          </a>
          <a href="/photo-signature" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Photo & Signature</h3>
              <p className="text-sm text-muted-foreground mt-1">Passport photos, signature resize</p>
            </div>
          </a>
          <a href="/calculators" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Calculators</h3>
              <p className="text-sm text-muted-foreground mt-1">Age, percentage, date diff</p>
            </div>
          </a>
          <a href="/scholarships" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Scholarships</h3>
              <p className="text-sm text-muted-foreground mt-1">Find funding for education</p>
            </div>
          </a>
        </div>
      </div>
    </main>
  );
}