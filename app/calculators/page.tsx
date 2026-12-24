"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState, useCallback, useEffect } from "react";
import QRCode from "qrcode";

// Calculator Types
type CalculatorType =
  | "percentage"
  | "age"
  | "date-diff"
  | "discount"
  | "gst"
  | "emi"
  | "salary"
  | "cgpa"
  | "unit-converter";

const calculatorData: Record<CalculatorType, {
  title: string;
  fields: { label: string; value: number }[];
  description: string;
  calculate: (values: Record<string, number>) => number | string;
}> = {
  percentage: {
    title: "Percentage Calculator",
    fields: [
      { label: "Part", value: 0 },
      { label: "Whole", value: 100 },
    ],
    description: "Find what percentage one value is of another",
    calculate: (v) => (v.whole === 0 ? 0 : (v.part / v.whole) * 100),
  },
  age: {
    title: "Age Calculator",
    fields: [
      { label: "Birth Year", value: 2000 },
      { label: "Current Year", value: 2025 },
    ],
    description: "Calculate age from birth year",
    calculate: (v) => v["current year"] - v["birth year"],
  },
  "date-diff": {
    title: "Date Difference Calculator",
    fields: [
      { label: "Start Date", value: 0 },
      { label: "End Date", value: 0 },
    ],
    description: "Calculate difference between two dates in days",
    calculate: (v) => Math.abs(v["end date"] - v["start date"]),
  },
  discount: {
    title: "Discount Calculator",
    fields: [
      { label: "Original Price", value: 1000 },
      { label: "Discount %", value: 20 },
    ],
    description: "Calculate discounted price and savings",
    calculate: (v) => {
      const savings = (v["original price"] * v["discount %"]) / 100;
      return v["original price"] - savings;
    },
  },
  gst: {
    title: "GST Calculator",
    fields: [
      { label: "Original Price", value: 1000 },
      { label: "GST Rate %", value: 18 },
    ],
    description: "Calculate price including GST",
    calculate: (v) => v["original price"] + (v["original price"] * v["gst rate %"]) / 100,
  },
  emi: {
    title: "EMI Calculator",
    fields: [
      { label: "Loan Amount", value: 500000 },
      { label: "Interest Rate %", value: 8 },
      { label: "Tenure (months)", value: 60 },
    ],
    description: "Calculate monthly EMI amount",
    calculate: (v) => {
      const r = (v["interest rate %"] / 100) / 12;
      const n = v["tenure (months)"];
      const p = v["loan amount"];
      if (r === 0) return p / n;
      return (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    },
  },
  salary: {
    title: "Salary Calculator",
    fields: [
      { label: "Basic Salary", value: 30000 },
      { label: "HRA %", value: 20 },
      { label: "DA %", value: 10 },
    ],
    description: "Calculate gross salary",
    calculate: (v) => {
      const hra = (v["hra %"] / 100) * v["basic salary"];
      const da = (v["da %"] / 100) * v["basic salary"];
      return v["basic salary"] + hra + da;
    },
  },
  cgpa: {
    title: "CGPA Calculator",
    fields: [
      { label: "Subject 1", value: 8 },
      { label: "Subject 2", value: 7 },
      { label: "Subject 3", value: 9 },
    ],
    description: "Calculate CGPA from subject grades",
    calculate: (v) => {
      const total = v["subject 1"] + v["subject 2"] + v["subject 3"];
      return (total / 3).toFixed(2);
    },
  },
  "unit-converter": {
    title: "Unit Converter",
    fields: [
      { label: "Value", value: 1 },
      { label: "From", value: 1 },
      { label: "To", value: 2 },
    ],
    description: "Convert between different units",
    calculate: (v) => {
      const value = v["value"];
      const from = v["from"];
      const to = v["to"];
      if (from === 1 && to === 2) return (value * 3.28084).toFixed(2);
      if (from === 2 && to === 1) return (value / 3.28084).toFixed(2);
      return value;
    },
  },
};

// Text Tool Types
type TextToolType = "word-counter" | "character-counter" | "case-converter" | "formatter" | "remove-spaces";

const textToolData: Record<TextToolType, {
  title: string;
  description: string;
}> = {
  "word-counter": {
    title: "Word Counter",
    description: "Count words and characters in your text",
  },
  "character-counter": {
    title: "Character Counter",
    description: "Count characters (with and without spaces)",
  },
  "case-converter": {
    title: "Case Converter",
    description: "Convert text to uppercase, lowercase, or title case",
  },
  formatter: {
    title: "Text Formatter",
    description: "Remove extra spaces, sort lines, remove duplicates",
  },
  "remove-spaces": {
    title: "Remove Extra Spaces",
    description: "Normalize whitespace in text",
  },
};

// QR Generator Types
type QRType = "url" | "text" | "contact" | "wifi";

const qrData: Record<QRType, {
  title: string;
  fields: { label: string; value: string }[];
  placeholder: string;
}> = {
  url: {
    title: "URL QR Code Generator",
    fields: [
      { label: "URL", value: "https://" },
    ],
    placeholder: "Enter URL (e.g., https://example.com)",
  },
  text: {
    title: "Text QR Code Generator",
    fields: [
      { label: "Text", value: "Hello World" },
    ],
    placeholder: "Enter text to encode",
  },
  contact: {
    title: "Contact QR Code Generator",
    fields: [
      { label: "Name", value: "Your Name" },
      { label: "Phone", value: "+91 98765 43210" },
      { label: "Email", value: "email@example.com" },
    ],
    placeholder: "Enter contact details",
  },
  wifi: {
    title: "Wi-Fi QR Code Generator",
    fields: [
      { label: "SSID", value: "MyNetwork" },
      { label: "Password", value: "password123" },
      { label: "Encryption", value: "WPA" },
    ],
    placeholder: "Enter Wi-Fi details",
  },
};

export default function CalculatorsPage() {
  const [activeCalculator, setActiveCalculator] = useState<CalculatorType>("percentage");
  const [calcValues, setCalcValues] = useState<Record<string, number>>({
    "percentage-part": 0,
    "percentage-whole": 100,
    "age-birth-year": 2000,
    "age-current-year": 2025,
    "date-diff-start": 0,
    "date-diff-end": 0,
    "discount-original-price": 1000,
    "discount-discount-percent": 20,
    "gst-original-price": 1000,
    "gst-gst-rate": 18,
    "emi-loan-amount": 500000,
    "emi-interest-rate": 8,
    "emi-tenure": 60,
    "salary-basic": 30000,
    "salary-hra-percent": 20,
    "salary-da-percent": 10,
    "cgpa-subject1": 8,
    "cgpa-subject2": 7,
    "cgpa-subject3": 9,
    "unit-converter-value": 1,
    "unit-converter-from": 1,
    "unit-converter-to": 2,
  });
  const [result, setResult] = useState<number | string>("0");
  const [error, setError] = useState<string | null>(null);
  const [activeQRType, setActiveQRType] = useState<QRType>("url");
  const [qrText, setQrText] = useState("");
  const [dates, setDates] = useState({ start: "", end: "" });
  // Resolve URL defaults after hydration so the static page remains stable.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const tool = new URLSearchParams(window.location.search).get("tool");
    if (tool && Object.hasOwn(calculatorData, tool)) setActiveCalculator(tool as CalculatorType);
    setCalcValues(values => ({ ...values, "age-current-year": new Date().getFullYear() }));
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleCalculate = useCallback(() => {
    const tool = calculatorData[activeCalculator];
    if (!tool) return;

    try {
      if (activeCalculator === "date-diff") {
        if (!dates.start || !dates.end) { setError("Choose both dates."); return; }
        setResult(Math.abs(Date.parse(dates.end) - Date.parse(dates.start)) / 86400000);
        setError(null);
        return;
      }
      const values = Object.fromEntries(tool.fields.map(field => {
        const label = field.label.toLowerCase();
        const key = activeCalculator + "-" + label.replace(/\s+/g, "-");
        return [label, calcValues[key] ?? field.value];
      }));
      if (activeCalculator === "emi" && values["tenure (months)"] <= 0) {
        setError("Tenure must be greater than zero."); return;
      }
      if (activeCalculator === "percentage" && values.whole === 0) {
        setError("Whole must be greater than zero."); return;
      }
      const calculated = tool.calculate(values);
      if (typeof calculated === "number" && !Number.isFinite(calculated)) {
        setError("Enter valid values."); return;
      }
      setResult(calculated);
      setError(null);
    } catch {
      setError("Calculation error");
      setResult("0");
    }
  }, [calcValues, activeCalculator, dates]);

  const handleFieldChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCalcValues({
      ...calcValues,
      [name]: Number(value || 0),
    });
  }, [calcValues]);

  const generateQR = useCallback(async () => {
    if (!qrText.trim()) {
      alert("Please enter text to generate QR code.");
      return;
    }
    try {
      const svg = await QRCode.toString(qrText, { type: "svg" });
      // Create a downloadable SVG
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "qr-code.svg";
      link.click();
      URL.revokeObjectURL(url);
      setResult("QR code generated and downloaded.");
    } catch {
      setResult("Failed to generate QR code.");
    }
  }, [qrText]);

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Everyday Utility Tools
        </h1>
        <p className="text-muted-foreground mb-8">
          Calculators, text utilities, and QR code generator — all processing happens
          in your browser.
        </p>

        {/* Calculator Selection */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2 mb-6">
          {Object.keys(calculatorData).map((key) => (
            <Button
              key={key}
              variant={activeCalculator === key ? "default" : "outline"}
              size="sm"
              onClick={() => { setActiveCalculator(key as CalculatorType); setError(null); setResult(""); }}
              className="flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium transition-colors"
            >
              {calculatorData[key as CalculatorType].title}
            </Button>
          ))}
        </div>

        {/* Calculator Form */}
        <Card className="p-6 mb-6">
          <h3 className="font-medium mb-4">{calculatorData[activeCalculator]?.title}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {calculatorData[activeCalculator]?.description}
          </p>

          <form className="space-y-3" onSubmit={event => { event.preventDefault(); handleCalculate(); }}>
            {activeCalculator === "date-diff" ? <div className="field-row">
              <label className="field-label">Start date<input type="date" value={dates.start} required onChange={e => setDates({ ...dates, start: e.target.value })}/></label>
              <label className="field-label">End date<input type="date" value={dates.end} required onChange={e => setDates({ ...dates, end: e.target.value })}/></label>
            </div> : calculatorData[activeCalculator]?.fields.map((field, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-3">
                <label htmlFor={"calc-field-" + idx} className="text-sm text-muted-foreground">{field.label}</label>
                <Input
                  id={"calc-field-" + idx}
                  type="number"
                  min="0"
                  step="any"
                  name={activeCalculator + "-" + field.label.toLowerCase().replace(/\s+/g, "-")}
                  value={calcValues[activeCalculator + "-" + field.label.toLowerCase().replace(/\s+/g, "-")] ?? field.value}
                  onChange={handleFieldChange}
                  className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            )) || []}

            <div className="mt-4">
              <Button
                variant="primary"
                type="submit"
              >
                Calculate
              </Button>
              {error && (
                <p className="text-xs text-destructive mt-2">{error}</p>
              )}
            </div>
          </form>
        </Card>

        {/* Result Display */}
        {activeCalculator && (
          <Card className="mt-4 p-6 text-center">
            <h3 className="text-2xl font-bold" id="result-value">
              {typeof result === "number" ? result.toFixed(2) : result}
            </h3>
            <p className="text-muted-foreground mt-2" id="result-description">
              {calculatorData[activeCalculator]?.description}
            </p>
          </Card>
        )}

        <TextUtilities/>

        {/* QR Code Generator Section */}
        <Card className="mb-8">
          <div className="p-5">
            <h3 className="font-medium mb-3">QR Code Generator</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Generate QR codes for URLs, text, contact information, or Wi-Fi networks
            </p>

            <p className="text-sm text-muted-foreground mb-4">
              Select the type of QR code you want to generate:
            </p>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  activeQRType === "url" && "bg-primary text-primary-foreground",
                  activeQRType === "text" && "bg-primary text-primary-foreground",
                  activeQRType === "contact" && "bg-primary text-primary-foreground",
                  activeQRType === "wifi" && "bg-primary text-primary-foreground",
                  "hover:bg-primary/10 hover:text-primary",
                  "disabled:opacity-50 disabled:pointer-events-none"
                )}
                onClick={() => setActiveQRType("url")}
                aria-label="URL QR Code"
              >
                URL
              </button>
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  activeQRType === "text" && "bg-primary text-primary-foreground",
                  "hover:bg-primary/10 hover:text-primary",
                  "disabled:opacity-50 disabled:pointer-events-none"
                )}
                onClick={() => setActiveQRType("text")}
                aria-label="Text QR Code"
              >
                Text
              </button>
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  activeQRType === "contact" && "bg-primary text-primary-foreground",
                  "hover:bg-primary/10 hover:text-primary",
                  "disabled:opacity-50 disabled:pointer-events-none"
                )}
                onClick={() => setActiveQRType("contact")}
                aria-label="Contact QR Code"
              >
                Contact
              </button>
              <button
                type="button"
                className={cn(
                  "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  activeQRType === "wifi" && "bg-primary text-primary-foreground",
                  "hover:bg-primary/10 hover:text-primary",
                  "disabled:opacity-50 disabled:pointer-events-none"
                )}
                onClick={() => setActiveQRType("wifi")}
                aria-label="Wi-Fi QR Code"
              >
                Wi-Fi
              </button>
            </div>

            <Input
              type="text"
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              placeholder={qrData[activeQRType].placeholder}
              className="w-full rounded-md border border-border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 mb-3"
              aria-label="Enter content for QR code"
            />

            <Button
              variant="primary"
              size="sm"
              onClick={generateQR}
              disabled={!qrText.trim()}
            >
              Generate QR Code
            </Button>

            {result && (
              <p className="text-xs text-muted-foreground mt-2">{result}</p>
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}

function TextUtilities() {
  const [tool, setTool] = useState<TextToolType>("word-counter");
  const [text, setText] = useState("");
  const output = tool === "word-counter" ? "Words: " + (text.trim() ? text.trim().split(/\s+/).length : 0)
    : tool === "character-counter" ? "Characters: " + text.length
    : tool === "case-converter" ? text.toUpperCase()
    : tool === "formatter" ? text.trim().replace(/\s+/g, " ")
    : text.replace(/\s+/g, "");
  return <Card className="mb-8">
    <h2 className="font-medium mb-4">Text utilities</h2>
    <label className="field-label">Tool<select value={tool} onChange={e => setTool(e.target.value as TextToolType)}>
      {Object.entries(textToolData).map(([id, item]) => <option key={id} value={id}>{item.title}</option>)}
    </select></label>
    <label className="field-label">Input text<textarea value={text} onChange={e => setText(e.target.value)} rows={4}/></label>
    <p role="status" className="text-output">{output || "Enter text to see the result."}</p>
  </Card>;
}
