import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals/tokens.css";
import "./globals/globals.css";
import Link from "next/link";
import { Header } from "@/components/header";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { IntakeProvider } from "@/components/intake";
import { QRProvider } from "@/components/qr-dialog";

export const metadata = {
  title: { default: "OneDesk | Digital Utility Portal", template: "%s | OneDesk" },
  description: "Browser-based document, exam and everyday utilities.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><IntakeProvider><QRProvider>
    <a className="skip-link" href="#content">Skip to content</a>
    <Header/>
    <div id="content" className="site-content"><PageBreadcrumb/>{children}</div>
    <footer className="portal-footer"><div className="portal-width footer-line">
      <span>100% Client-Side Execution (Zero Server Uploads)</span>
      <nav aria-label="Footer"><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Use</Link><Link href="/about">About</Link></nav>
      <span className="mono">v1.2</span>
    </div></footer>
  </QRProvider></IntakeProvider></body></html>;
}