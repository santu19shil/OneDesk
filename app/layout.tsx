import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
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
import { Toasts } from "@/components/toasts";
import { DeveloperContact } from "@/components/developer-contact";
import { UniversalPrintProvider } from "@/components/universal-print";
import { WorkstationProvider } from "@/components/workstation-navigation";
import { IntakeProvider } from "@/components/intake";
import { QRProvider } from "@/components/qr-dialog";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import type { Metadata, Viewport } from "next";

const SITE_URL = "https://deskplix.vercel.app";

export const metadata: Metadata = {
  title: "Deskplix — Document, Photo & Exam Utilities",
  description: "Free browser-based PDF tools, exam photo and signature resizer, A4 passport photo sheet maker, and cut-off age calculator.",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "r3Iz5bXCzNWbDR_ZMsdHdXdExci6gjm9ID1TfeQxzF4",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <IntakeProvider>
          <QRProvider>
            <UniversalPrintProvider>
              <WorkstationProvider>
                <a className="skip-link" href="#content">Skip to content</a>
                <Header />
                <div id="content" className="site-content">
                  <PageBreadcrumb />
                  {children}
                </div>
                <footer className="portal-footer directory-footer" id="architecture">
                  <div className="portal-width footer-columns">
                    <section>
                      <h2>PDF & Docs</h2>
                      <Link href="/pdf-tools">PDF Tools</Link>
                      <Link href="/document-scanner">Document Scanner</Link>
                      <Link href="/documents">Documents</Link>
                    </section>
                    <section>
                      <h2>Exam & Photo</h2>
                      <Link href="/photo-signature">Photo & Signature</Link>
                      <Link href="/calculators">Calculators</Link>
                      <Link href="/qr">QR Code Generator</Link>
                    </section>
                    <section>
                      <h2>Utilities</h2>
                      <Link href="/documents">Document Templates</Link>
                      <Link href="/calculators">Calculators</Link>
                      <Link href="/qr">QR Code Generator</Link>
                    </section>
                    <section>
                      <h2>Info</h2>
                      <Link href="/about">About Deskplix</Link>
                      <Link href="/privacy">Privacy</Link>
                      <Link href="/terms">Terms</Link>
                    </section>
                  </div>
                  <DeveloperContact />
                </footer>
                <Toasts />
              </WorkstationProvider>
            </UniversalPrintProvider>
          </QRProvider>
        </IntakeProvider>
      </body>
    </html>
  );
}