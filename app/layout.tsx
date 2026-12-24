import "./globals/tokens.css";
import "./globals/globals.css";
import Link from "next/link";
import { Header } from "@/components/header";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { BrandMark } from "@/components/brand";

export const metadata = {
  title: { default: "OneDesk | Digital Utilities", template: "%s | OneDesk" },
  description: "Browser-based utilities for files, education, calculations and daily work.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <a className="skip-link" href="#content">Skip to content</a>
    <Header/>
    <div id="content" className="site-content"><PageBreadcrumb/>{children}</div>
    <footer className="site-footer">
      <div className="footer-inner">
        <Link href="/" className="brand"><BrandMark/><span>OneDesk</span></Link>
        <nav aria-label="Footer navigation">
          <Link href="/scholarships/rag">Scholarship Finder</Link>
          <Link href="/jobs-exams/rag">Exam &amp; Job Search</Link>
          <Link href="/privacy">Privacy</Link>
          <a href="mailto:santushil.cse.tcea.2027@gmail.com">Email support</a>
        </nav>
      </div>
    </footer>
  </body></html>;
}
