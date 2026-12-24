"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState , useCallback} from "react";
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
    calculate: (v) => v.currentYear - v.birthYear,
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
  const [activeTextTool, setActiveTextTool] = useState<TextToolType>("word-counter");
  const [activeQRType, setActiveQRType] = useState<QRType>("url");
  const [qrText, setQrText] = useState("");

  const handleCalculate = useCallback(() => {
    const tool = calculatorData[activeCalculator];
    if (!tool) return;

    try {
      const values = { ...calcValues };
      const calculated = tool.calculate(values);
      setResult(typeof calculated === "number" ? calculated : calculated);
      setError(null);
    } catch (e) {
      setError("Calculation error");
      setResult("0");
    }
  }, [calcValues, activeCalculator]);

  const handleFieldChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCalcValues({
      ...calcValues,
      [name]: Number(value || 0),
    });
  }, [calcValues]);

  const handleTextToolChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { value } = e.target;
    // Process based on tool type
    let resultText = value;

    switch (activeTextTool) {
      case "word-counter": {
        const words = value.trim().split(/\s+/).filter((w) => w.length > 0).length;
        const characters = value.length;
        setResult(`Words: ${words}\nCharacters: ${characters}`);
        return;
      }
      case "character-counter": {
        const withSpaces = value.length;
        const withoutSpaces = value.replace(/\s/g, "").length;
        setResult(`With spaces: ${withSpaces}\nWithout spaces: ${withoutSpaces}`);
        return;
      }
      case "case-converter": {
        const lower = value.toLowerCase();
        const upper = value.toUpperCase();
        const title = value.replace(/\w\S*/g, (txt) =>
          txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
        setResult(`Lowercase: ${lower}\nUPPERCASE: ${upper}\nTitle Case: ${title}`);
        return;
      }
      case "formatter": {
        const normalized = value.replace(/\s+/g, " ").trim();
        setResult(`Normalized: "${normalized}"`);
        return;
      }
      case "remove-spaces": {
        const noSpaces = value.replace(/\s+/g, "");
        setResult(`Without spaces: "${noSpaces}"`);
        return;
      }
    }
  }, [activeTextTool]);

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
    } catch (err) {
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
              onClick={() => setActiveCalculator(key as CalculatorType)}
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

          <form className="space-y-3">
            {calculatorData[activeCalculator]?.fields.map((field, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-3">
                <label className="text-sm text-muted-foreground">{field.label}</label>
                <Input
                  type="number"
                  min="0"
                  name={field.label.toLowerCase().replace(/\s+/g, "-")}
                  value={calcValues[field.label.toLowerCase().replace(/\s+/g, "-")] || 0}
                  onChange={handleFieldChange}
                  className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            )) || []}

            <div className="mt-4">
              <Button
                variant="primary"
                type="submit"
                onClick={handleCalculate}
                disabled={error !== null}
              >
                Calculate
              </Button>
              {error && (
                <p className="text-xs text-destructive mt-2">An error occurred during calculation.</p>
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

        {/* Text Tools Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {Object.entries(textToolData).map(([key, data]) => (
            <Card key={key} className="p-4">
              <h4 className="font-medium mb-2">{data.title}</h4>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {data.description}
              </p>
              <textarea
                className="w-full h-24 rounded-md border border-border px-3 py-2 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder={data.title.toLowerCase().replace(/-/g, " ")}
                onChange={handleTextToolChange}
                aria-label={data.title.toLowerCase().replace(/-/g, " ")}
              />
              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {}}
                >
                  Process
                </Button>
              </div>
            </Card>
          ))}
        </div>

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