import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./globals/tokens.css";
import "./globals/globals.css";
import "./globals/portal.css";
import "./globals/scanner.css";
import "./globals/studio.css";
import "./globals/directory.css";
import Link from "next/link";
import { Header } from "@/components/header";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { IntakeProvider } from "@/components/intake";
import { QRProvider } from "@/components/qr-dialog";
import { WorkstationProvider } from "@/components/workstation-navigation";
import { Toasts } from "@/components/toasts";
import { UniversalPrintProvider } from "@/components/universal-print";

export const metadata = {
  title: { default: "OneDesk | Digital Utility Portal", template: "%s | OneDesk" },
  description: "Browser-based document, exam and everyday utilities.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><IntakeProvider><QRProvider><UniversalPrintProvider><WorkstationProvider>
    <a className="skip-link" href="#content">Skip to content</a>
    <Header/>
    <div id="content" className="site-content"><PageBreadcrumb/>{children}</div>
    <footer className="portal-footer directory-footer" id="architecture"><div className="portal-width footer-columns">
      <section><h2>Tools</h2><Link href="/pdf-tools">PDF Tools</Link><Link href="/photo-signature">Photo &amp; Signature</Link><Link href="/print-studio">Print Studio</Link></section>
      <section><h2>Exam Standards</h2><p className="mono">UPSC · SSC · IBPS · State PSC</p><Link href="/#exam-presets">Exam Presets</Link><p>Check the current notice for exact requirements.</p></section>
      <section><h2>Privacy</h2><p>All files stay in your browser.</p><Link href="/privacy">Privacy Policy</Link><Link href="/accessibility">Accessibility</Link></section>
      <section><h2>OneDesk <span className="mono">v1.2</span></h2><Link href="/about">About</Link><Link href="/terms">Terms of Use</Link></section>
    </div></footer>
    <Toasts/>
  </WorkstationProvider></UniversalPrintProvider></QRProvider></IntakeProvider></body></html>;
}
