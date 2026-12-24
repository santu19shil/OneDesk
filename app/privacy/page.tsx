import Link from "next/link";
import { cn } from "@/lib/utils";

export default function PrivacyPage() {
  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Privacy Policy
        </h1>

        <div className="prose max-w-none">
          <h2 className="text-2xl font-bold mb-4">Your Privacy, Your Data</h2>

          <h3 className="text-xl font-medium mb-3">Core Principles</h3>
          <ol className="list-decimal space-y-2 mb-6">
            <li>
              <strong>No user accounts:</strong> OneDesk does not require, collect, or store
              any user account information. All tools are accessible without signup.
            </li>
            <li>
              <strong>No data collection:</strong> We do not collect, store, or transmit
              any personal data, files, or browsing activity.
            </li>
            <li>
              <strong>Browser-based processing:</strong> All document, image, and PDF
              processing happens entirely within your browser using JavaScript and
              Web APIs. No files are uploaded to our servers.
            </li>
            <li>
              <strong>No advertising or profiling:</strong> OneDesk does not display
              ads, track users, or build profiles for marketing purposes.
            </li>
          </ol>

          <h3 className="text-xl font-medium mb-3">What Happens to Your Files</h3>
          <p className="text-muted-foreground mb-4">
            When you use any tool on OneDesk, your files are processed locally in your
            browser. The following occurs:
          </p>
          <ul className="list-disc space-y-1 mb-4">
            <li>Files are read from your device via the file picker.</li>
            <li>Processing happens using browser-based libraries (pdf-lib, Canvas APIs, etc.).</li>
            <li>Output files are generated as temporary browser objects (Object URLs).</li>
            <li>You can download the processed output.</li>
            <li>Object URLs are revoked immediately after download to release memory.</li>
          </ul>

          <h3 className="text-xl font-medium mb-3">Third-Party Services</h3>
          <p className="text-muted-foreground mb-4">
            OneDesk does not integrate with third-party APIs that receive user documents
            or personal files. All functionality is implemented using open-source
            libraries running entirely in the browser.
          </p>

          <h3 className="text-xl font-medium mb-3">Data Retention</h3>
          <p className="text-muted-foreground mb-4">
            Nothing. We do not retain any user data, file content, or processing history.
            When you close the page or refresh, all in-memory state is lost.
          </p>

          <h3 className="text-xl font-medium mb-3">Cookies and Tracking</h3>
          <p className="text-muted-foreground">
            OneDesk minimal use of essential cookies only for session management. No
            analytics scripts, tracking pixels, or advertising cookies are deployed.
          </p>

          <h3 className="text-xl font-medium mb-3">Changes to This Policy</h3>
          <p className="text-muted-foreground">
            We may update this privacy policy from time to time. We will notify users
            of significant changes by updating the "Last updated" date below.
          </p>

          <div className="mt-8 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Last updated: December 2026
            </p>
          </div>
        </div>

        <footer className="mt-8 pt-8 border-t border-border">
          <div className="grid max-w-2xl mx-auto">
            <p className="text-sm text-muted-foreground">
              If you have questions about this privacy policy, contact us at
              <a href="mailto:info@onedesk.example" className="text-primary hover:text-primary/90 transition-colors">
                info@onedesk.example
              </a>
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}