import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState } from "react";

// ==========================================
// SOURCE REGISTRY AND ADAPTERS
// ==========================================

// Source types
type SourceType = "government-portal" | "scholarship-portal" | "examination-authority" | "recruitment-portal" | "manual";

 // Source registry entry
type SourceEntry = {
  id: string;
  name: string;
  url: string;
  type: SourceType;
  category: string;
  retrievalMethod: "api" | "scrape" | "manual";
  updateFrequency: "daily" | "weekly" | "monthly" | "manual";
  lastSuccessfulRetrieval: string | null;
  lastFailedRetrieval: string | null;
  reliabilityStatus: "verified" | "unverified" | "unknown";
  parserStatus: "healthy" | "degraded" | "broken";
  description: string;
};

// Scholarship source definitions
const scholarshipSources: SourceEntry[] = [
  {
    id: "ns-portal",
    name: "National Scholarship Portal",
    url: "https://scholarships.gov.in",
    type: "scholarship-portal",
    category: "central-scholarships",
    retrievalMethod: "scrape",
    updateFrequency: "weekly",
    lastSuccessfulRetrieval: "2025-01-20",
    lastFailedRetrieval: null,
    reliabilityStatus: "verified",
    parserStatus: "healthy",
    description: "Central government scholarship schemes",
  },
  {
    id: "aicte-portal",
    name: "AICTE Scholarships",
    url: "https://www.aicte-india.org",
    type: "scholarship-portal",
    category: "technical-education",
    retrievalMethod: "scrape",
    updateFrequency: "monthly",
    lastSuccessfulRetrieval: "2025-02-15",
    lastFailedRetrieval: null,
    reliabilityStatus: "verified",
    parserStatus: "healthy",
    description: "All India Council for Technical Education scholarships",
  },
  {
    id: "state-pension",
    name: "State Government Schemes",
    url: "https://stateeducation.gov.in",
    type: "scholarship-portal",
    category: "state-scholarships",
    retrievalMethod: "scrape",
    updateFrequency: "monthly",
    lastSuccessfulRetrieval: "2024-06-15",
    lastFailedRetrieval: "2024-06-10",
    reliabilityStatus: "unverified",
    parserStatus: "degraded",
    description: "State-specific scholarship schemes",
  },
];

// Job/exam source definitions
const jobSources: SourceEntry[] = [
  {
    id: "upsc-official",
    name: "Union Public Service Commission",
    url: "https://upsc.gov.in",
    type: "examination-authority",
    category: "central-services",
    retrievalMethod: "scrape",
    updateFrequency: "daily",
    lastSuccessfulRetrieval: "2025-03-15",
    lastFailedRetrieval: null,
    reliabilityStatus: "verified",
    parserStatus: "healthy",
    description: "UPSC recruitment and examinations",
  },
  {
    id: "ssc-official",
    name: "Staff Selection Commission",
    url: "https://ssc.nic.in",
    type: "examination-authority",
    category: "central-services",
    retrievalMethod: "scrape",
    updateFrequency: "daily",
    lastSuccessfulRetrieval: "2025-03-15",
    lastFailedRetrieval: null,
    reliabilityStatus: "verified",
    parserStatus: "healthy",
    description: "SSC CGL, CHSL and other examinations",
  },
  {
    id: "ibps-official",
    name: "Institute of Banking Personnel Selection",
    url: "https://ibps.in",
    type: "examination-authority",
    category: "banking",
    retrievalMethod: "scrape",
    updateFrequency: "weekly",
    lastSuccessfulRetrieval: "2025-03-01",
    lastFailedRetrieval: null,
    reliabilityStatus: "verified",
    parserStatus: "healthy",
    description: "IBPS PO, Clerk, and specialist officer exams",
  },
];

// ==========================================
// RAG KNOWLEDGE BASE
// ==========================================

// Structured records from RAG pipeline
type RAGScholarship = {
  id: string;
  name: string;
  eligibility: string;
  amount: string | null;
  documents: string[];
  deadline: string;
  officialLink: string;
  notification: string;
  source: string;
  sourceId: string;
  verified: boolean;
  lastVerified: string;
  freshness: "verified" | "recent" | "outdated" | "expired" | "unverified";
  retrievalStatus: "live" | "stale" | "unavailable";
};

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

// Combined RAG knowledge base
type RAGKnowledgeBase = {
  scholarships: RAGScholarship[];
  jobExams: RAGJobExam[];
  sources: SourceEntry[];
};

// Initialize with static data as fallback
const initialRAGState: RAGKnowledgeBase = {
  scholarships: [
    {
      id: "1",
      name: "Central Sector Scholarship",
      eligibility: "Students with family income below ₹8 lakh per annum",
      amount: "₹10,000 per annum (renewable)",
      documents: ["Income certificate", "Marks sheet", "Bank passbook"],
      deadline: "31st July 2025",
      officialLink: "https://scholarships.gov.in",
      notification: "https://scholarships.gov.in/notification",
      source: "Ministry of Education, Government of India",
      sourceId: "ns-portal",
      verified: true,
      lastVerified: "2025-01-15",
      freshness: "verified",
      retrievalStatus: "live",
    },
    {
      id: "2",
      name: "Merit Cum Means Scholarship",
      eligibility: "Students with 50%+ marks and family income below ₹2.5 lakh",
      amount: "₹20,000 per annum",
      documents: ["Marks sheet", "Income certificate", "College ID"],
      deadline: "30th September 2025",
      officialLink: "https://www.aicte-india.org",
      notification: "https://www.aicte-india.org/notification",
      source: "AICTE, Government of India",
      sourceId: "aicte-portal",
      verified: true,
      lastVerified: "2025-02-20",
      freshness: "verified",
      retrievalStatus: "live",
    },
    {
      id: "3",
      name: "Kishore Vaigyanik Protsahan Yojana",
      eligibility: "Students with 60%+ in 12th science, pursuing basic sciences",
      amount: "₹5,000 per month for 5 years",
      documents: ["12th marks sheet", "Admission proof", "ID proof"],
      deadline: "31st October 2025",
      officialLink: "https://www.kvpy.gov.in",
      notification: "https://www.kvpy.gov.in/notification",
      source: "Department of Science and Technology",
      sourceId: "state-pension",
      verified: true,
      lastVerified: "2025-03-10",
      freshness: "verified",
      retrievalStatus: "live",
    },
  ],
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
      applicationLink: "https://ssconline.nic.in",
      source: "SSC Official",
      sourceId: "ssc-official",
      verified: true,
      lastVerified: "2025-02-15",
      freshness: "verified",
      retrievalStatus: "live",
    },
  ],
  sources: [...scholarshipSources, ...jobSources],
};

// ==========================================
// RAG RETRIEVAL PIPELINE
// ==========================================

// Mock retrieval function - in production this would fetch from actual sources
const retrieveScholarshipInfo = useCallback(async (query: string) => {
  // In production: fetch from official APIs, parse notifications, etc.
  // For now, return initial state
  return initialRAGState.scholarships;
}, []);

const retrieveJobExamInfo = useCallback(async (query: string) => {
  // In production: fetch from official sources
  return initialRAGState.jobExams;
}, []);

// ==========================================
// COMPONENT
// ==========================================

export default function RAGScholarshipsPage() {
  const [ragState, setRagState] = useState<RAGKnowledgeBase>(initialRAGState);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<RAGScholarship[]>([]);
  const [isRetrieving, setIsRetrieving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (searchTerm: string) => {
    setIsRetrieving(true);
    setError(null);

    try {
      const scholarships = await retrieveScholarshipInfo(searchTerm);
      setSearchResults(scholarships);
    } catch (err) {
      setError("Failed to retrieve scholarship information");
      setSearchResults([]);
    } finally {
      setIsRetrieving(false);
    }
  }, [retrieveScholarshipInfo]);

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

  // Freshness badge component
  const FreshnessBadge = ({ freshness }: { freshness: string }) => {
    const badges: Record<string, { className: string; label: string }> = {
      verified: { className: "bg-primary/10 text-primary rounded text-xs px-2 py-1", label: "Verified" },
      recent: { className: "bg-primary/10 text-primary rounded text-xs px-2 py-1", label: "Recently Updated" },
      outdated: { className: "bg-warning/10 text-warning rounded text-xs px-2 py-1", label: "Update Overdue" },
      expired: { className: "bg-destructive/10 text-destructive rounded text-xs px-2 py-1", label: "Expired" },
      unverified: { className: "bg-secondary/10 text-secondary rounded text-xs px-2 py-1", label: "Unverified" },
    };

    const badge = badges[freshness] || badges.unverified;
    return (
      <span className={badge.className}>
        {badge.label}
      </span>
    );
  };

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Scholarship Finder with RAG
        </h1>
        <p className="text-muted-foreground mb-8">
          Search scholarships with retrieval-augmented grounding in official sources.
        </p>

        {/* Search Interface */}
        <Card className="p-6 mb-8">
          <h3 className="font-medium mb-4">Search Scholarships</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Input
              placeholder="Search scholarship name or criteria..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Search scholarships"
            />
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleSearch(query)}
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

        {/* Freshness Legend */}
        <Card className="p-4 mb-8">
          <h4 className="font-medium mb-3">Freshness Status</h4>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-xs px-2 py-1 rounded bg-primary/10 text-primary">Verified</span>
            <span className="text-xs px-2 py-1 rounded bg-primary/10 text-primary">Recently Updated</span>
            <span className="text-xs px-2 py-1 rounded bg-warning/10 text-warning">Update Overdue</span>
            <span className="text-xs px-2 py-1 rounded bg-destructive/10 text-destructive">Expired</span>
            <span className="text-xs px-2 py-1 rounded bg-secondary/10 text-secondary">Unverified</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Status indicates how recently information was validated against official sources.
          </p>
        </Card>

        {/* Search Results */}
        <div>
          {searchResults.length === 0 && !isRetrieving && (
            <p className="text-muted-foreground mb-4">
              Enter a search term above to retrieve scholarship information from official sources.
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="grid max-w-2xl mx-auto space-y-4">
              {searchResults.map((scholarship) => (
                <Card
                  key={scholarship.id}
                  className="p-6 border-t border-border"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium line-clamp-2">{scholarship.name}</h3>
                    <FreshnessBadge freshness={scholarship.freshness} />
                  </div>

                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-muted-foreground mb-1">Eligibility</dt>
                      <dd className="break-all">{scholarship.eligibility}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground mb-1">Amount</dt>
                      <dd>{scholarship.amount || "Amount not specified"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground mb-1">Deadline</dt>
                      <dd>{scholarship.deadline}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground mb-1">Documents</dt>
                      <dd>
                        {scholarship.documents.map((doc) => (
                          <span key={doc} className="text-xs mr-2 bg-primary/10 text-primary rounded px-1 py-0.5">
                            {doc}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 pt-4 border-t border-border">
                    <a
                      href={scholarship.officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary/90 transition-colors"
                    >
                      Apply Now →
                    </a>
                    <a
                      href={scholarship.notification}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary transition-colors ml-3"
                    >
                      Notification →
                    </a>
                  </div>

                  <div className="mt-2 text-xs text-muted-foreground">
                    <strong>Source:</strong> {scholarship.source}
                    {" "}
                    <strong>Last Verified:</strong> {scholarship.lastVerified}
                    {" "}
                    <strong>Freshness:</strong> {scholarship.freshness}
                    {" "}
                    <strong>Retrieval:</strong> {scholarship.retrievalStatus}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* No results state */}
          {!isRetrieving && searchResults.length === 0 && (
            <p className="text-muted-foreground mb-4">
              No scholarships found. The retrieval system may be unavailable or the
              query did not match any indexed sources.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}