"use client";
import { Input } from "@/components/u/ui/input";

import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { useState , useCallback} from "react";

type JobExam = {
  id: string;
  organization: string;
  position: string;
  eligibility: string;
  ageLimit: string;
  applicationFee: string;
  importantDates: {
    applicationStart: string;
    applicationEnd: string;
    examDate?: string;
  };
  requiredDocuments: string[];
  officialNotification: string;
  applicationLink: string;
  source: string;
  verified: boolean;
  lastVerified: string;
};

const jobExams: JobExam[] = [
  {
    id: "1",
    organization: "Union Public Service Commission",
    position: "Deputy Collector",
    eligibility: "Graduate with 3 years experience",
    ageLimit: "21-30 years",
    applicationFee: "₹200 (SC/ST exempted)",
    importantDates: {
      applicationStart: "1st January 2025",
      applicationEnd: "31st January 2025",
    },
    requiredDocuments: ["Graduate degree", "Experience certificate", "ID proof"],
    officialNotification: "https://upsc.gov.in",
    applicationLink: "https://upsconline.nic.in",
    source: "UPSC Official",
    verified: true,
    lastVerified: "2025-01-10",
  },
  {
    id: "2",
    organization: "Staff Selection Commission",
    position: "Combined Graduate Level",
    eligibility: "Graduate in any discipline",
    ageLimit: "18-32 years",
    applicationFee: "₹100 (Women/SC/ST exempted)",
    importantDates: {
      applicationStart: "1st February 2025",
      applicationEnd: "1st March 2025",
      examDate: "15th May 2025",
    },
    requiredDocuments: ["Graduate degree", "Marks sheet", "ID proof"],
    officialNotification: "https://ssc.nic.in",
    applicationLink: "https://ssconline.nic.in",
    source: "SSC Official",
    verified: true,
    lastVerified: "2025-02-15",
  },
  {
    id: "3",
    organization: "State Public Service Commission",
    position: "Assistant Section Officer",
    eligibility: "Postgraduate with qualifying exam score",
    ageLimit: "21-35 years",
    applicationFee: "₹300",
    importantDates: {
      applicationStart: "15th January 2025",
      applicationEnd: "15th February 2025",
    },
    requiredDocuments: ["Postgraduate degree", "Marks sheet", "ID proof"],
    officialNotification: "https://psc.gov.in",
    applicationLink: "https://psconline.gov.in",
    source: "State PSC Official",
    verified: false,
    lastVerified: "2024-07-20",
  },
  {
    id: "4",
    organization: "IBPS",
    position: "Probationary Officer",
    eligibility: "Graduate with 55% marks",
    ageLimit: "20-30 years",
    applicationFee: "₹850 (online)",
    importantDates: {
      applicationStart: "1st March 2025",
      applicationEnd: "21st March 2025",
      examDate: "10th April 2025",
    },
    requiredDocuments: ["Graduate degree", "Marks sheet", "Photo & signature"],
    officialNotification: "https://ibps.in",
    applicationLink: "https://ibpsonline.ibps.in",
    source: "IBPS Official",
    verified: true,
    lastVerified: "2025-03-01",
  },
];

export default function JobsExamsPage() {
  const [filters, setFilters] = useState<{
    organization?: string;
    position?: string;
    verifiedOnly?: boolean;
  }>({});

  const [searchQuery, setSearchQuery] = useState("");

  const filteredJobs = jobExams.filter((job) => {
    const matchesSearch =
      job.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.position.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilters =
      (!filters.organization || job.organization.toLowerCase().includes(filters.organization.toLowerCase())) &&
      (!filters.position || job.position.toLowerCase().includes(filters.position.toLowerCase())) &&
      (!filters.verifiedOnly || job.verified);

    return matchesSearch && matchesFilters;
  });

  const handleReset = useCallback(() => {
    setFilters({});
    setSearchQuery("");
  }, []);

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Government Jobs & Exams
        </h1>
        <p className="text-muted-foreground mb-8">
          Public listings for government jobs, entrance examinations, and recruitment notifications.
        </p>

        {/* Filters Section */}
        <Card className="mb-8 p-6">
          <h3 className="font-medium mb-4">Filter Jobs & Exams</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2">Organization</label>
              <select
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onChange={(e) => setFilters({ ...filters, organization: e.target.value })}
              >
                <option value="">All organizations</option>
                <option value="UPSC">Union Public Service Commission</option>
                <option value="SSC">Staff Selection Commission</option>
                <option value="IBPS">Institute of Banking Personnel Selection</option>
                <option value="State PSC">State Public Service Commission</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2">Position</label>
              <select
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onChange={(e) => setFilters({ ...filters, position: e.target.value })}
              >
                <option value="">All positions</option>
                <option value="deputy collector">Deputy Collector</option>
                <option value="probationary officer">Probationary Officer</option>
                <option value="assistant section officer">Assistant Section Officer</option>
                <option value="combined graduate">Combined Graduate Level</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2">Verified Only</label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.verifiedOnly}
                  onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })}
                  className="rounded border border-current p-1"
                />
                Show only verified listings
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div>
              <label className="text-sm text-muted-foreground mb-2">Search</label>
              <Input
                placeholder="Search jobs/exams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                Reset Filters
              </Button>
            </div>
          </div>
        </Card>

        {/* Job/Exam Listings */}
        <div>
          {filteredJobs.length === 0 && (
            <p className="text-muted-foreground mb-4">
              No jobs or exams found matching your criteria. Try adjusting your filters.
            </p>
          )}

          {filteredJobs.map((job) => (
            <Card
              key={job.id}
              className="p-6 border-t border-border"
            >
              <h3 className="font-medium mb-3">{job.position} at {job.organization}</h3>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground mb-1">Eligibility</dt>
                  <dd className="break-all">{job.eligibility}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground mb-1">Age Limit</dt>
                  <dd>{job.ageLimit}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground mb-1">Application Fee</dt>
                  <dd>{job.applicationFee}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground mb-1">Required Documents</dt>
                  <dd>
                    {job.requiredDocuments.map((doc) => (
                      <span key={doc} className="text-xs mr-2 bg-primary/10 text-primary rounded px-1 py-0.5">
                        {doc}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex gap-2 mb-2">
                  <span
                    className={cn(
                      "text-xs px-2 py-1 rounded",
                      job.verified ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
                    )}
                    >
                    {job.verified ? "Verified" : "Unverified"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Last verified: {job.lastVerified}
                  </span>
                </div>

                <div>
                  <a
                    href={job.applicationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:text-primary/90 transition-colors flex items-center gap-1">
                    Apply Now
                    <svg className="w-3 h-3" viewBox="0 0 24 24">
                      <path d="M9 18l6-6-6-6m5 3h3v3h-3zm-5-9h3v3h-3zm3.5 2.5l3.2-3.2L15 6.5l-3.3 3.3L5.5 1.8z" />
                    </svg>
                  </a>
                  <a
                    href={job.officialNotification}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors">
                    Notification
                  </a>
                </div>

                {!job.verified && (
                  <p className="text-xs text-destructive mt-1">
                    ⚠ This listing has not been recently verified. Please check the official source.
                  </p>
                )}
              </div>
            </Card>
          ))}

          <div className="mt-8 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              {" "}
              Note: Application deadlines and fees are subject to change. Always verify
              details on the official website before applying.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}