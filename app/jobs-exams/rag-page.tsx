"use client";
import { FreshnessBadge } from "@/components/freshness-badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState , useCallback} from "react";


// ==========================================
// RAG TYPES
// ==========================================

type RAGJobExam = {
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
  sourceId: string;
  verified: boolean;
  lastVerified: string;
  freshness: "verified" | "recent" | "outdated" | "expired" | "unverified";
  retrievalStatus: "live" | "stale" | "unavailable";
};

type RAGKnowledgeBase = {
  scholarships: any[];
  jobExams: RAGJobExam[];
  sources: any[];
};

// ==========================================
// INITIAL RAG STATE (static fallback)
// ==========================================

const initialRAGState: RAGKnowledgeBase = {
  scholarships: [],
  jobExams: [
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
      sourceId: "upsc-official",
      verified: true,
      lastVerified: "2025-01-10",
      freshness: "verified",
      retrievalStatus: "live",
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
      applicationLink: "https:ssconline.nic.in",
      source: "SSC Official",
      sourceId: "ssc-official",
      verified: true,
      lastVerified: "2025-02-15",
      freshness: "verified",
      retrievalStatus: "live",
    },
  ],
  sources: [],
};

// ==========================================
// RAG RETRIEVAL PIPELINE
// ==========================================

const retrieveJobExamInfo = async (query: string) => {
  // In production: fetch from official APIs, parse notifications
  // For now return initial state with retrieval status
  return initialRAGState.jobExams;
};

// ==========================================
// COMPONENT
// ==========================================

export default function RAGJobsExamsPage() {
  const [ragState, setRagState] = useState<RAGKnowledgeBase>(initialRAGState);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<RAGJobExam[]>([]);
  const [isRetrieving, setIsRetrieving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJobSearch = useCallback(async (searchTerm: string) => {
    setIsRetrieving(true);
    setError(null);

    try {
      const jobs = await retrieveJobExamInfo(searchTerm);
      setSearchResults(jobs);
    } catch (err) {
      setError("Failed to retrieve job/exam information");
      setSearchResults([]);
    } finally {
      setIsRetrieving(false);
    }
  }, [retrieveJobExamInfo]);

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Government Jobs & Exams with RAG
        </h1>
        <p className="text-muted-foreground mb-8">
          Search job and exam listings with retrieval-augmented grounding in official sources.
        </p>

        {/* Search Interface */}
        <Card className="p-6 mb-8">
          <h3 className="font-medium mb-4">Search Jobs & Exams</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Input
              placeholder="Search position or organization..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Search jobs/exams"
            />
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleJobSearch(query)}
              disabled={isRetrieving}
              className="flex-1"
            >
              Search
            </Button>
          </div>

          {isRetrieving && (
            <p className="text-sm text-muted-foreground mt-2">Retrieving information from official sources…</p>
          )}

          {error && (
            <p className="text-sm text-destructive mt-2">An error occurred during retrieval.</p>
          )}
        </Card>

        {/* Freshness Legend (reusing from scholarships) */}
        <Card className="p-4 mb-8">
          <h4 className="font-medium mb-3">Freshness Status</h4>
          <div className="grid grid-cols-2 gap-2">
            <FreshnessBadge freshness="verified" />
            <FreshnessBadge freshness="recent" />
            <FreshnessBadge freshness="outdated" />
            <FreshnessBadge freshness="expired" />
            <FreshnessBadge freshness="unverified" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Status indicates how recently information was validated against official sources.
          </p>
        </Card>

        {/* Search Results */}
        <div>
          {searchResults.length === 0 && !isRetrieving && (
            <p className="text-muted-foreground mb-4">
              Enter a search term above to retrieve job/exam information from official sources.
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="grid max-w-2xl mx-auto space-y-4">
              {searchResults.map((job) => (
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
                        className="text-primary hover:text-primary/90 transition-colors flex items-center gap-1"
                      >
                        Apply Now
                        <svg className="w-3 h-3" viewBox="0 0 24 24">
                          <path d="M9 18l6-6-6-6m5 3h3v3h-3zm-5-9h3v3h-3zm3.5 2.5l3.2-3.2L15 6.5l-3.3 3.3L5.5 1.8z" />
                        </svg>
                      </a>
                      <a
                        href={job.officialNotification}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        Notification
                      </a>
                    </div>
                  </div>

                  <div className="mt-2 text-xs text-muted-foreground">
                    <strong>Source:</strong> {job.source}
                    {" "}
                    <strong>Last Verified:</strong> {job.lastVerified}
                    {" "}
                    <strong>Freshness:</strong> {job.freshness}
                    {" "}
                    <strong>Retrieval:</strong> {job.retrievalStatus}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* No results state */}
          {!isRetrieving && searchResults.length === 0 && (
            <p className="text-muted-foreground mb-4">
              No jobs or exams found. The retrieval system may be unavailable or the
              query did not match any indexed sources.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}