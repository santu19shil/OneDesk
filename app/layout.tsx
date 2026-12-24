import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./globals/tokens.css";
import "./globals/globals.css";
import "./globals/shell.css";
import Link from "next/link";
import { Header } from "@/components/header";
import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { IntakeProvider } from "@/components/intake";

export const metadata = {
  title: { default: "OneDesk | Digital Utility & Document Portal", template: "%s | OneDesk" },
  description: "Local document processing, education listings and everyday browser utilities.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <IntakeProvider>
      <a className="skip-link" href="#content">Skip to content</a>
      <Header/>
      <div id="content" className="site-content"><PageBreadcrumb/>{children}</div>
      <footer className="site-footer">
        <div className="shell-width footer-grid">
          <section><h2>Platform Notice</h2>
            <p>Files are processed on your device. OneDesk does not upload or retain your file contents on a server.</p>
            <a href="mailto:santushil.cse.tcea.2027@gmail.com">Contact support</a>
          </section>
          <nav aria-label="Utility Directory"><h2>Utility Directory</h2>
            <Link href="/#services-documents">Document &amp; Photo</Link>
            <Link href="/#services-education">Scholarships &amp; Jobs</Link>
            <Link href="/#services-utilities">Calculators &amp; Workspace</Link>
          </nav>
          <nav aria-label="Governance and Legal"><h2>Governance &amp; Legal</h2>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Use</Link>
            <Link href="/accessibility">Accessibility</Link>
          </nav>
          <section><h2>Portal Metadata</h2>
            <p className="release-tag">Release v1.0 &bull; Client-Side Engine</p>
            <Link href="/about">About OneDesk</Link>
          </section>
        </div>
      </footer>
    </IntakeProvider>
  </body></html>;
}
