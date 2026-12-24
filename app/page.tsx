import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState } from "react";
import { FreshnessBadge } from "@/app/scholarships/rag-page";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Sticky Header */}
        <header className="fixed top-0 left-0 right-0 bg-white border-b border-border height-16 z-50 px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <Sun className="w-5 h-5"/>
              <span className="text-xl font-bold tracking-tight">OneDesk</span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              aria-label="Search tools"
            >
              Search tools
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <div className="mt-16 md:mt-20 text-center">
          <h1 className="text-3xl font-bold tracking-tight mb-3">
            One Platform for Everyday Digital Needs
          </h1>
          <p className="text-lg text-muted-foreground mb-6">
            Free browser tools for PDFs, photos, and exam forms. Files never leave your device.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2 mb-6">
            <button
              type="button"
              className={cn(
                "flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium transition-colors",
                "bg-primary text-primary-foreground"
              )}
              onClick={() => window.location.hash = "pdf"}
            >
              PDF & Docs
            </button>
            <button
              type="button"
              className={cn(
                "flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium transition-colors",
                "hover:bg-primary/10 hover:text-primary"
              )}
              onClick={() => window.location.hash = "photo"}
            >
              Photo & Signature
            </button>
            <button
              type="button"
              className={cn(
                "flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium transition-colors",
                "hover:bg-primary/10 hover:text-primary"
              )}
              onClick={() => window.location.hash = "exam"}
            >
              Exam & Jobs
            </button>
            <button
              type="button"
              className={cn(
                "flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium transition-colors",
                "hover:bg-primary/10 hover:text-primary"
              )}
              onClick={() => window.location.hash = "calculators"}
            >
              Calculators
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="border-b border-border pb-4 mb-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="w-full md:w-auto">
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border border-border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  "bg-primary text-primary-foreground"
                )}
                onClick={() => window.location.hash = "all"}
              >
                All (13)
              </button>
            </div>
            <div className="w-full md:w-auto">
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border border-border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  "bg-primary text-primary-foreground"
                )}
                onClick={() => window.location.hash = "pdf"}
              >
                PDF & Docs
              </button>
            </div>
            <div className="w-full md:w-auto">
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border border-border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  "bg-primary text-primary-foreground"
                )}
                onClick={() => window.location.hash = "exam"}
              >
                Exam & Photo
              </button>
            </div>
            <div className="w-full md:w-auto">
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border border-border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  "bg-primary text-primary-foreground"
                )}
                onClick={() => window.location.hash = "print"}
              >
                Print & ID
              </button>
            </div>
            <div className="w-full md:w-auto">
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border border-border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  "bg-primary text-primary-foreground"
                )}
                onClick={() => window.location.hash = "calculators"}
              >
                Calculators & Everyday
              </button>
            </div>
          </div>
        </div>

        {/* Quick File Drop Strip */}
        <div className="border-t border-border pt-4 mb-8">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Drag & drop or browse:</span>
            <button
              type="button"
              className="btn-ghost text-sm hover:text-primary transition-colors"
              onClick={() => window.location.hash = ""}
            >
              Select file
            </button>
            <span className="text-sm text-muted-foreground">
              <a href="/pdf-tools" className="underline">Try sample PDF</a>
            </span>
            <span className="text-sm text-muted-underline">
              <a href="/photo-signature" className="underline">Try sample photo</a>
            </span>
          </div>
        </div>

        {/* Tool Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-7xl mx-auto">
          {/* PDF & Docs Column */}
          <div className="space-y-3">
            <Card className="p-4">
              <h4 className="font-medium">PDF & Docs</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>PDF Tools</li>
                <li>Smart Document Scanner</li>
                <li>Documents</li>
                <li>File & Text Utilities</li>
              </ul>
            </Card>
          </div>
          {/* Exam & Photo Column */}
          <div className="space-y-3">
            <Card className="p-4">
              <h4 className="font-medium">Exam & Photo</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>Photo & Signature (UPSC/SSC 20–50 KB)</li>
                <li>Bulk Photo Background Studio</li>
                <li>Mixed Customer Photo Sheet Maker</li>
              </ul>
            </Card>
          </div>
          {/* Print & ID Column */}
          <div className="space-y-3">
            <Card className="p-4">
              <h4 className="font-medium">Print & ID</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>ID Card Layout Studio</li>
                <li>Universal Print Studio</li>
              </ul>
            </Card>
          </div>
          {/* Calculators & Everyday Column */}
          <div className="space-y-3">
            <Card className="p-4">
              <h4 className="font-medium">Calculators & Everyday</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>Cut-Off Age Calculator</li>
                <li>Print Job Calculator</li>
                <li>Calculators</li>
                <li>Productivity</li>
                <li>QR Code Generator</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}