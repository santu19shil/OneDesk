import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState } from "react";

// Template Types
type TemplateType =
  | "resume"
  | "biodata"
  | "cover-letter"
  | "job-application"
  | "leave-application"
  | "scholarship-application"
  | "college-application"
  | "formal-email"
  | "invoice"
  | "quotation";

const templateData: Record<TemplateType, {
  title: string;
  fields: { label: string; placeholder: string }[];
  description: string;
}> = {
  resume: {
    title: "Resume/CV Template",
    fields: [
      { label: "Full Name", placeholder: "Your Full Name" },
      { label: "Contact Email", placeholder: "email@example.com" },
      { label: "Phone Number", placeholder: "+91 98765 43210" },
      { label: "Current Position", placeholder: "Job Title" },
      { label: "Education", placeholder: "University/College Name" },
      { label: "Experience", placeholder: "Company Name, Role, Duration" },
    ],
    description: "Professional resume template with standard sections",
  },
  biodata: {
    title: "Biodata Template",
    fields: [
      { label: "Full Name", placeholder: "Your Full Name" },
      { label: "Father's Name", placeholder: "Father's Name" },
      { label: "Date of Birth", placeholder: "DD/MM/YYYY" },
      { label: "Gender", placeholder: "Male/Female" },
      { label: "Category", placeholder: "General/OBC/SC/ST" },
      { label: "Address", placeholder: "Complete Address" },
    ],
    description: "Standard biodata format for applications and forms",
  },
  "cover-letter": {
    title: "Cover Letter Template",
    fields: [
      { label: "Applicant Name", placeholder: "Your Full Name" },
      { label: "Position Applied For", placeholder: "Job Position" },
      { label: "Company Name", placeholder: "Company Name" },
      { label: "Relevant Experience", placeholder: "Your experience details" },
      { label: "Why You", placeholder: "Why you're suitable for this role" },
    ],
    description: "Professional cover letter for job applications",
  },
  "job-application": {
    title: "Job Application Letter",
    fields: [
      { label: "Applicant Name", placeholder: "Your Full Name" },
      { label: "Position Applied For", placeholder: "Job Title" },
      { label: "Company Name", placeholder: "Company Name" },
      { label: "Reason for Applying", placeholder: "Why you're applying" },
      { label: "Contact Information", placeholder: "Phone/Email" },
    ],
    description: "Standard job application format",
  },
  "leave-application": {
    title: "Leave Application",
    fields: [
      { label: "Employee Name", placeholder: "Your Name" },
      { label: "Leave Type", placeholder: "Casual/Medical/Earned" },
      { label: "Start Date", placeholder: "DD/MM/YYYY" },
      { label: "End Date", placeholder: "DD/MM/YYYY" },
      { label: "Reason", placeholder: "Reason for leave" },
      { label: "Contact During Leave", placeholder: "Available or not" },
    ],
    description: "Formal leave application format for employers",
  },
  "scholarship-application": {
    title: "Scholarship Application Draft",
    fields: [
      { label: "Applicant Name", placeholder: "Your Full Name" },
      { label: "Course Applied For", placeholder: "Course Name" },
      { label: "Institution", placeholder: "College/University Name" },
      { label: "Financial Need", placeholder: "Brief financial situation" },
      { label: "Academic Achievements", placeholder: "Your achievements" },
      { label: "Why This Scholarship", placeholder: "Why you deserve this" },
    ],
    description: "Scholarship application draft template",
  },
  "college-application": {
    title: "College Application Letter",
    fields: [
      { label: "Applicant Name", placeholder: "Your Full Name" },
      { label: "Program Applied For", placeholder: "Course/Program Name" },
      { label: "Institution Name", placeholder: "College/University" },
      { label: "Academic Background", placeholder: "Your qualifications" },
      { label: "Personal Statement", placeholder: "Why this course/institution" },
      { label: "Contact Information", placeholder: "Phone/Email" },
    ],
    description: "College application letter format",
  },
  "formal-email": {
    title: "Formal Email Template",
    fields: [
      { label: "Recipient Name", placeholder: "Mr./Ms. Name" },
      { label: "Subject", placeholder: "Email Subject" },
      { label: "Body", placeholder: "Main message content" },
      { label: "Your Name", placeholder: "Your Full Name" },
      { label: "Your Position", placeholder: "Your Title/Role" },
    ],
    description: "Professional email format for business communication",
  },
  invoice: {
    title: "Invoice Template",
    fields: [
      { label: "Invoice Number", placeholder: "INV-001" },
      { label: "Date", placeholder: "DD/MM/YYYY" },
      { label: "Client Name", placeholder: "Client Company Name" },
      { label: "Items Description", placeholder: "List of services/products" },
      { label: "Amount", placeholder: "₹ Amount" },
      { label: "Tax Amount", placeholder: "₹ Amount" },
      { label: "Total", placeholder: "₹ Amount" },
    ],
    description: "Standard business invoice format",
  },
  quotation: {
    title: "Quotation Template",
    fields: [
      { label: "Quotation Number", placeholder: "QTN-001" },
      { label: "Date", placeholder: "DD/MM/YYYY" },
      { label: "Client Name", placeholder: "Client Company Name" },
      { label: "Valid Until", placeholder: "DD/MM/YYYY" },
      { label: "Items Description", placeholder: "List of services/products" },
      { label: "Amount", placeholder: "₹ Amount" },
      { label: "Tax", placeholder: "Tax %" },
      { label: "Total Amount", placeholder: "₹ Amount" },
    ],
    description: "Business quotation format for client proposals",
  },
};

export default function DocumentsPage() {
  const [activeTemplate, setActiveTemplate] = useState<TemplateType>("resume");
  const [templateData, setTemplateData] = useState<
    { label: string; placeholder: string }[]
  >(templateData.resume.fields);
  const [inputs, setInputs] = useState<Record<string, string>>(
    templateData.resume.fields.reduce(
      (acc, field) => ({ ...acc, [field.label]: "" }),
      {}
    )
  );
  const [error, setError] = useState<string | null>(null);

  const handleFieldChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs({ ...inputs, [name]: value });
  }, [inputs]);

  const generateAndDownload = useCallback(() => {
    try {
      const fields = templateData.map((field) => ({
        label: field.label,
        value: inputs[field.label] || "",
      }));

      // Create a simple text representation
      const content = fields
        .map((field) => `${field.label}: ${field.value}`)
        .join("\n");

      // Create blob and download
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${activeTemplate}-template.txt`;
      link.click();
      URL.revokeObjectURL(url);

      setError(null);
    } catch (e) {
      setError("Failed to generate document");
    }
  }, [activeTemplate, templateData, inputs]);

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Document Creation
        </h1>
        <p className="text-muted-foreground mb-8">
          Create professional documents, resumes, letters, and templates — all in your browser.
        </p>

        {/* Template Selection */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-6">
          Object.keys(templateData).map((key) => (
            <Button
              key={key}
              variant={activeTemplate === key ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTemplate(key as TemplateType)}
              className="flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium transition-colors"
            >
              {templateData[key as TemplateType].title}
            </Button>
          ))
        </div>

        {/* Template Form */}
        <Card className="p-6">
          <h3 className="font-medium mb-4">{templateData[activeTemplate]?.title}</h3>
          <p className="text-sm text-muted-foreground mb-4">{templateData[activeTemplate]?.description}</p>

          <form>
            {templateData[activeTemplate]?.fields.map((field, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-3 mb-3">
                <label className="text-sm text-muted-foreground">{field.label}</label>
                <Input
                  type="text"
                  name={field.label.toLowerCase().replace(/\s+/g, "-")}
                  placeholder={field.placeholder}
                  value={inputs[field.label] || ""}
                  onChange={handleFieldChange}
                  className="w-full rounded-md border border-border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            )) || []}

            <div className="mt-6">
              <Button
                variant="primary"
                onClick={generateAndDownload}
                disabled={Object.values(inputs).every((v) => v.trim() === "")}
              >
                Generate & Download
              </Button>
              {error && (
                <p className="text-xs text-destructive mt-2">Failed to generate document.</p>
              )}
            </div>
          </form>
        </Card>

        {/* Template Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {Object.entries(templateData).map(([key, data]) => (
            <Card key={key} className="h-full">
              <div className="p-4">
                <h4 className="font-medium mb-2">{data.title}</h4>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {data.description}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTemplate(key as TemplateType)}
                >
                  Use Template
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}