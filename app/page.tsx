"use client";
export default function HomePage() {
  return (
    <main className="min-h-screen bg-background p-4">
      <h1 className="hidden">OneDesk</h1>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-6">
          One Platform for Everyday Digital Needs
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
          Browser-based tools for PDFs, photos, scholarships, jobs, calculators, and documents —
          all running locally on your device.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <a href="/pdf-tools" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M19 15v2h2v-2h-2zm-2-4h-2v2h2v-2zm0 8h-2v2h2v-2zm-6-4h2v-2H8v2zm4-16v2h2V9H8V7zm4 4v2h4V7h-4zm-4 8v2h2v-2H8v-2zm0 8h2v-2H8v-2zm4-16v2h2V5h-4V3zm4 8h2v2h-2V9zm0 4h2v-2h-2V13zm4-16h2v2h-2V7zm0 4h2v2h-2V11zm4 8h2v2h-2V13z" /></svg>
              <h3 className="font-medium">PDF Tools</h3>
              <p className="text-sm text-muted-foreground mt-1">Merge, split, compress, and convert PDFs</p>
            </div>
          </a>
          <a href="/photo-signature" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Photo & Signature</h3>
              <p className="text-sm text-muted-foreground mt-1">Passport photos, signature resize, background removal</p>
            </div>
          </a>
          <a href="/scholarships" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Scholarships</h3>
              <p className="text-sm text-muted-foreground mt-1">Find and filter scholarships by criteria</p>
            </div>
          </a>
          <a href="/jobs-exams" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Jobs & Exams</h3>
              <p className="text-sm text-muted-foreground mt-1">Government jobs and examination listings</p>
            </div>
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/calculators" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Calculators</h3>
              <p className="text-sm text-muted-foreground mt-1">Percentage, age, date difference, and more</p>
            </div>
          </a>
          <a href="/documents" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Documents</h3>
              <p className="text-sm text-muted-foreground mt-1">Resume, cover letter, and template creation</p>
            </div>
          </a>
          <a href="/productivity" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Productivity</h3>
              <p className="text-sm text-muted-foreground mt-1">Task planner, calendar, notes, and focus tools</p>
            </div>
          </a>
          <a href="/about" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">About</h3>
              <p className="text-sm text-muted-foreground mt-1">Privacy policy and platform information</p>
            </div>
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/pdf-tools" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Popular Tools</h3>
              <p className="text-sm text-muted-foreground mt-1">PDF merge, photo maker, signature resize</p>
            </div>
          </a>
          <a href="/photo-signature" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Photo & Signature</h3>
              <p className="text-sm text-muted-foreground mt-1">Passport photos, signature resize</p>
            </div>
          </a>
          <a href="/calculators" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Calculators</h3>
              <p className="text-sm text-muted-foreground mt-1">Age, percentage, date diff</p>
            </div>
          </a>
          <a href="/scholarships" className="group rounded-lg overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            <div className="p-6">
              <svg className="w-6 h-6 mb-3" viewBox="0 0 24 24"><path d="M12 3v2m0 18v2m9-11H3m21 4H7m2 4H6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <h3 className="font-medium">Scholarships</h3>
              <p className="text-sm text-muted-foreground mt-1">Find funding for education</p>
            </div>
          </a>
        </div>
      </div>
    </main>
  );
}