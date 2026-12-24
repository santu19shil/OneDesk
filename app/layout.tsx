import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
import "@types/node";
import "@fontsource/ibm-plex-mono/latin-400.css";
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
  verification: {
    google: "r3Iz5bXCzNWbDR_ZMsdHdXdExci6gjm9ID1TfeQxzF4",
  },
  metadataBase: new URL("https://vercel.app"),
  title: { default: "OneDesk — Document, Photo & Exam Utilities" },
  description: "Free browser-based tools for PDF editing, exam photos, signatures, and cut-off age calculation. 100% local processing, no uploads.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><IntakeProvider><QRProvider><UniversalPrintProvider><WorkstationProvider>
    <a className="skip-link" href="#content">Skip to content</a>
    <Header/>
    <div id="content" className="site-content"><PageBreadcrumb/>{children}</div>
    <footer className="portal-footer directory-footer" id="architecture">
      <div className="portal-width footer-columns">
        <section>
          <h2>PDF & Docs</h2>
          <Link href="/pdf-tools">PDF Tools</h2>
          <Link href="/document-scanner">Document Scanner</h2>
          <Link href="/mixed-photo-sheets">Photo &amp; Print Sheet</h2>
        </section>
        <section>
          <h2>Exam &amp; Photo</h2>
          <Link href="/photo-signature">Photo &amp; Signature</h2>
          <Link href="/calculators">Calculators</h2>
          <Link href="/qr">QR Code Generator</h2>
        </section>
        <section>
          <h2>Documents &amp; Forms</h2>
          <Link href="/documents">Documents</h2>
          <Link href="/text-files">File &amp; Text Utilities</h2>
        </section>
        <section>
          <h2>Info</h2>
          <Link href="/about">About OneDesk</h2>
          <Link href="/privacy">Privacy</h2>
          <Link href="/terms">Terms</h2>
        </section>
      </div>
    </footer>
    <Toasts/>
  </WorkstationProvider></UniversalPrintProvider></QRProvider></IntakeProvider></body></html>;