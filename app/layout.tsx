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
import "./globals/mobile.css";
import "./globals/shell.css";
import "./globals/print.css";
import Link from "next/link";
import { Header } from "@/components/header";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { IntakeProvider } from "@/components/intake";
import { QRProvider } from "@/components/qr-dialog";
import { WorkstationProvider } from "@/components/workstation-navigation";
import { Toasts } from "@/components/toasts";
import { UniversalPrintProvider } from "@/components/universal-print";
import { DeveloperContact } from "@/components/developer-contact";

export const metadata = {
  title: { default: "OneDesk", template: "%s | OneDesk" },
  description: "Browser-based document, exam and everyday utilities.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><IntakeProvider><QRProvider><UniversalPrintProvider><WorkstationProvider>
    <a className="skip-link" href="#content">Skip to content</a>
    <Header/>
    <div id="content" className="site-content"><PageBreadcrumb/>{children}</div>
    <footer className="portal-footer directory-footer" id="architecture"><div className="portal-width footer-columns">
      <section><h2>Documents &amp; Photos</h2><Link href="/pdf-tools">PDF Tools</Link><Link href="/photo-signature">Photo &amp; Signature</Link><Link href="/document-scanner">Document Scanner</Link><Link href="/documents">Documents</Link></section>
      <section><h2>Other Utilities</h2><Link href="/print-studio">Print Studio</Link><Link href="/print-job">Print Job Calculator</Link><Link href="/calculators">Calculators</Link><Link href="/qr">QR Generator</Link></section>
      <section><h2>Information</h2><Link href="/about">About OneDesk</Link><Link href="/#exam-presets">Quick Actions</Link><Link href="/accessibility">Accessibility</Link></section>
      <section><h2>Policies</h2><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Use</Link></section>
    </div><DeveloperContact/></footer>
    <Toasts/>
  </WorkstationProvider></UniversalPrintProvider></QRProvider></IntakeProvider></body></html>;
}
