"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState , useCallback} from "react";

type Scholarship = {
  id: string;
  name: string;
  eligibility: string;
  amount: string;
  documents: string[];
  deadline: string;
  officialLink: string;
  notification: string;
  source: string;
  verified: boolean;
  lastVerified: string;
};

const scholarships: Scholarship[] = [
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
    verified: true,
    lastVerified: "2025-01-15",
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
    verified: true,
    lastVerified: "2025-02-20",
  },
  {
    id: "3",
    name: "State Government Merit Scholarship",
    eligibility: "Top performing students in state board exams",
    amount: "Varies by state (₹5,000-₹50,000)",
    documents: ["Marks sheet", "Domicile certificate", "ID proof"],
    deadline: "Varies by state",
    officialLink: "https://stateeducation.gov.in",
    notification: "https://stateeducation.gov.in/notifications",
    source: "Various State Governments",
    verified: false,
    lastVerified: "2024-06-15",
  },
  {
    id: "4",
    name: "Kishore Vaigyanik Protsahan Yojana",
    eligibility: "Students with 60%+ in 12th science, pursuing basic sciences",
    amount: "₹5,000 per month for 5 years",
    documents: ["12th marks sheet", "Admission proof", "ID proof"],
    deadline: "31st October 2025",
    officialLink: "https://www.kvpy.gov.in",
    notification: "https://www.kvpy.gov.in/notification",
    source: "Department of Science and Technology",
    verified: true,
    lastVerified: "2025-03-10",
  },
];

export default function ScholarshipsPage() {
  const [filters, setFilters] = useState<{
    state?: string;
    educationLevel?: string;
    class?: string;
    degree?: string;
    income?: string;
    marks?: string;
    category?: string;
    deadline?: string;
  }>({});

  const [searchQuery, setSearchQuery] = useState("");

  const filteredScholarships = scholarships.filter((scholarship) => {
    const matchesSearch =
      scholarship.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scholarship.source.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter by eligibility keywords
    const matchesEligibility =
      (!filters.income || scholarship.eligibility.toLowerCase().includes(filters.income.toLowerCase())) &&
      (!filters.marks || scholarship.eligibility.toLowerCase().includes(filters.marks.toLowerCase()));

    return matchesSearch && matchesEligibility;
  });

  const handleReset = useCallback(() => {
    setFilters({});
    setSearchQuery("");
  }, []);

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Scholarship Finder
        </h1>
        <p className="text-muted-foreground mb-8">
          Search and filter scholarships by state, education level, income criteria, and more.
        </p>

        {/* Filters Section */}
        <Card className="mb-8 p-6">
          <h3 className="font-medium mb-4">Filter Scholarships</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2">Education Level</label>
              <select
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onChange={(e) => setFilters({ ...filters, educationLevel: e.target.value })}
              >
                <option value="">All levels</option>
                <option value="undergraduate">Undergraduate</option>
                <option value="postgraduate">Postgraduate</option>
                <option value="phd">PhD</option>
                <option value="diploma">Diploma</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2">Income Criteria</label>
              <select
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onChange={(e) => setFilters({ ...filters, income: e.target.value })}
              >
                <option value="">All incomes</option>
                <option value="below 2.5lakh">Below ₹2.5 lakh</option>
                <option value="below 5lakh">Below ₹5 lakh</option>
                <option value="below 8lakh">Below ₹8 lakh</option>
                <option value="below 10lakh">Below ₹10 lakh</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2">Category</label>
              <select
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="">All categories</option>
                <option value="general">General</option>
                <option value="obc">OBC</option>
                <option value="sc">SC</option>
                <option value="st">ST</option>
                <option value="ews">EWS</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div>
              <label className="text-sm text-muted-foreground mb-2">Class/Year</label>
              <select
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onChange={(e) => setFilters({ ...filters, class: e.target.value })}
              >
                <option value="">All classes</option>
                <option value="10">Class 10</option>
                <option value="12">Class 12</option>
                <option value="graduation">Graduation</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2">Degree</label>
              <select
                className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onChange={(e) => setFilters({ ...filters, degree: e.target.value })}
              >
                <option value="">All degrees</option>
                <option value="engineering">Engineering</option>
                <option value="medical">Medical</option>
                <option value="arts">Arts</option>
                <option value="science">Science</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2">Deadline</label>
            <select
              className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              onChange={(e) => setFilters({ ...filters, deadline: e.target.value })}
            >
              <option value="">All deadlines</option>
              <option value="upcoming">Upcoming deadlines</option>
              <option value="expired">Expired</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2">Search</label>
            <Input
              placeholder="Search scholarships..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          <div className="mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
            >
              Reset Filters
            </Button>
          </div>
        </Card>

        {/* Scholarship Listings */}
        <div>
          {filteredScholarships.length === 0 && (
            <p className="text-muted-foreground mb-4">
              No scholarships found matching your criteria. Try adjusting your filters.
            </p>
          )}

          {filteredScholarships.map((scholarship) => (
            <Card
              key={scholarship.id}
              className="p-6 border-t border-border"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-medium line-clamp-2">{scholarship.name}</h3>
                <span
                  className={cn(
                    "text-xs px-2 py-1 rounded",
                    scholarship.verified ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
                  )}
                >
                  {scholarship.verified ? "Verified" : "Unverified"}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground mb-1">Eligibility</dt>
                  <dd className="break-all">{scholarship.eligibility}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground mb-1">Amount</dt>
                  <dd>{scholarship.amount}</dd>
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
                  className="text-primary hover:text-primary/90 transition-colors">
                  Apply Now →
                </a>
                <a
                  href={scholarship.notification}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors ml-3">
                  Notification →
                </a>
              </div>

              {!scholarship.verified && (
                <p className="text-xs text-destructive mt-2">
                  ⚠ This listing has not been recently verified. Please check the official source.
                </p>
              )}
            </Card>
          ))}

          <div className="mt-8 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              {" "}
              Note: Application deadlines and eligibility criteria are subject to change.
              Always verify details on the official source.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}