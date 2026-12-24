import "./globals/globals.css";
import Link from "next/link";
import { Header } from "@/components/header";
import { MobileHeader } from "@/components/header";

export const metadata = {
  title: "OneDesk - Universal Digital Utility Platform",
  description: "A privacy-first, browser-based platform with PDF tools, photo editing, scholarship search, job listings, calculators, and document creation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground">
        <Header />
        <MobileHeader />
        <main className="mt-16">
          {children}
        </main>
        <footer className="border-t border-border py-8 mt-auto">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <h4 className="font-medium mb-3">OneDesk</h4>
                <p className="text-muted-foreground text-sm">
                  Browser-based digital utility platform. No account required.
                </p>
              </div>
              <div>
                <h5 className="font-medium mb-3">Tools</h5>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/pdf-tools" className="hover:text-primary transition-colors">PDF Tools</Link></li>
                  <li><Link href="/photo-signature" className="hover:text-primary transition-colors">Photo & Signature</Link></li>
                  <li><Link href="/scholarships" className="hover:text-primary transition-colors">Scholarships</Link></li>
                  <li><Link href="/jobs-exams" className="hover:text-primary transition-colors">Jobs & Exams</Link></li>
                  <li><Link href="/calculators" className="hover:text-primary transition-colors">Calculators</Link></li>
                  <li><Link href="/documents" className="hover:text-primary transition-colors">Documents</Link></li>
                  <li><Link href="/productivity" className="hover:text-primary transition-colors">Productivity</Link></li>
                  <li><Link href="/scholarships/rag" className="hover:text-primary transition-colors">Scholarships RAG</Link></li>
                  <li><Link href="/jobs-exams/rag" className="hover:text-primary transition-colors">Jobs Exams RAG</Link></li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-3">Company</h5>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/about" className="hover:text-primary transition-colors">About</Link></li>
                  <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link></li>
                  <li><Link href="/terms" className="hover:text-primary transition-colors">Terms</Link></li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-3">Contact</h5>
                <ul className="space-y-2 text-sm">
                  <li>info@onedesk.example</li>
                  <li>@example.com</li>
                </ul>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}