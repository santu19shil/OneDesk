import Link from "next/link";
import { cn } from "@/lib/utils";

export default function AboutPage() {
  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          About OneDesk
        </h1>

        <div className="grid max-w-2xl mx-auto mb-8">
          <div className="rounded-lg bg-card p-6">
            <h3 className="font-medium mb-3">Our Mission</h3>
            <p className="text-muted-foreground mb-6">
              OneDesk is a universal digital utility platform designed to provide
              essential tools for everyday digital needs — without compromising
              user privacy or requiring accounts.
            </p>
            <ul className="space-y-3 text-sm">
              <li>
                <span className="font-medium">No account required:</span> Use all tools
                instantly without signing up or logging in.
              </li>
              <li>
                <span className="font-medium">Privacy-first:</span> All processing happens
                in your browser. Your files never leave your device.
              </li>
              <li>
                <span className="font-medium">Free forever:</span> All core features are
                available at no cost with no hidden fees.
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Feature Categories</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg bg-card p-4">
              <h4 className="font-small text-muted-foreground mb-2">Document Tools</h4>
              <ul className="space-y-2 text-sm">
                <li>PDF merge, split, compress</li>
                <li>PDF to image conversion</li>
                <li>PDF editing and formatting</li>
              </ul>
            </div>
            <div className="rounded-lg bg-card p-4">
              <h4 className="font-small text-muted-foreground mb-2">Photo & Signature</h4>
              <ul className="space-y-2 text-sm">
                <li>Passport photo maker</li>
                <li>Signature resize and compression</li>
                <li>Image format conversion</li>
              </ul>
            </div>
          </div>
          <div className="rounded-lg bg-card p-4">
            <h4 className="font-small text-muted-foreground mb-2">Career & Education</h4>
            <ul className="space-y-2 text-sm">
              <li>Scholarship finder</li>
              <li>Government job listings</li>
              <li>Exam preparation resources</li>
            </ul>
          </div>
          <div className="rounded-lg bg-card p-4">
            <h4 className="font-small text-muted-foreground mb-2">Everyday Tools</h4>
            <ul className="space-y-2 text-sm">
              <li>Calculators (percentage, age, GST, EMI)</li>
              <li>Text utilities (counter, case converter)</li>
              <li>QR code generator</li>
            </ul>
          </div>
        </div>

        <footer className="mt-8 pt-8 border-t border-border">
          <div className="grid max-w-2xl mx-auto">
            <p className="text-sm text-muted-foreground">
              OneDesk is a privacy-first, browser-based platform. We do not store your
              files, personal data, or browsing activity. All tools process data
              entirely on your device.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}