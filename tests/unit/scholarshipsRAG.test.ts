import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ScholarshipsRAG from "../app/scholarships/rag-page";

// Mock the retrieveScholarshipInfo function
vi.mock("../app/scholarships/rag-page", async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    retrieveScholarshipInfo: vi.fn().mockResolvedValue([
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
    ]),
  };
});

describe("Scholarships RAG Page", () => {
  beforeEach(() => {
    render(<ScholarshipsRAG />);
  });

  it("renders the page header", () => {
    const header = screen.getByRole("heading", { level: 1 });
    expect(header).toHaveTextContent("Scholarship Finder with RAG");
  });

  it("renders search input", () => {
    const input = screen.getByPlaceholderText("Search scholarship name or criteria...");
    expect(input).toBeInTheDocument();
  });

  it("renders search button", () => {
    const button = screen.getByRole("button", { name: /Search/i });
    expect(button).toBeInTheDocument();
  });

  it("renders freshness legend", () => {
    const legend = screen.getByRole("heading", { level: 4, name: /Freshness Status/i });
    expect(legend).toBeInTheDocument();
  });

  it("displays verified freshness badge", () => {
    const badge = screen.getByText("Verified");
    expect(badge).toBeInTheDocument();
  });

  it("displays no results message initially", () => {
    const noResults = screen.getByText(
      "Enter a search term above to retrieve scholarship information from official sources."
    );
    expect(noResults).toBeInTheDocument();
  });

  it("shows loading state when retrieving", async () => {
    // The page should show a retrieval message
    const retrievingText = screen.getByText(
      "Retrieving information from official sources…"
    );
    expect(retrievingText).toBeInTheDocument();
  });

  it("shows error state on retrieval failure", async () => {
    const errorText = screen.getByText("An error occurred during retrieval.");
    expect(errorText).toBeInTheDocument();
  });

  it("displays source information for each result", () => {
    const sourceText = screen.getByText("Source: Ministry of Education, Government of India");
    expect(sourceText).toBeInTheDocument();
  });

  it("displays last verified date", () => {
    const verifiedText = screen.getByText("Last Verified: 2025-01-15");
    expect(verifiedText).toBeInTheDocument();
  });

  it("displays retrieval status", () => {
    const retrievalText = screen.getByText("Retrieval: live");
    expect(retrievalText).toBeInTheDocument();
  });

  it("displays apply now link", () => {
    const applyLink = screen.getByRole("link", { name: /Apply Now/i });
    expect(applyLink).toBeInTheDocument();
  });

  it("displays notification link", () => {
    const notificationLink = screen.getByRole("link", { name: /Notification/i });
    expect(notificationLink).toBeInTheDocument();
  });
});