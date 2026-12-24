"use client";

import { ToolFrame, ToolTitle, useWorkspaceParams } from "@/components/workspace-frame";


import { QRButton } from "@/components/qr-dialog";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { Suspense, useState, useCallback, useEffect } from "react";
import { ExamAge } from "@/components/exam-age";
import { notify } from "@/lib/feedback";
import { dateDifference, formatCalculation, nonnegativeNumber } from "@/lib/calculator-input";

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
      { label: "Current Year", value: new Date().getFullYear() },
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

export default function CalculatorsPage() {
  return <Suspense fallback={<p role="status">Loading calculators…</p>}><CalculatorsWorkspace/></Suspense>;
}

function CalculatorsWorkspace() {
  const workspaceParams = useWorkspaceParams();
  const [activeCalculator, setActiveCalculator] = useState<CalculatorType>("percentage");
  const [calcValues, setCalcValues] = useState<Record<string, number | string>>({
    "percentage-part": 0,
    "percentage-whole": 100,
    "age-birth-year": 2000,
    "age-current-year": new Date().getFullYear(),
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
  const [result, setResult] = useState<number | string>("");
  const [error, setError] = useState<string | null>(null);
  const [dates, setDates] = useState({ start: "", end: "" });
  // Resolve URL defaults after hydration so the static page remains stable.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const tool = new URLSearchParams(workspaceParams?.toString() ?? window.location.search).get("tool");
    if (tool && Object.hasOwn(calculatorData, tool)) setActiveCalculator(tool as CalculatorType);
    setCalcValues(values => ({ ...values, "age-current-year": new Date().getFullYear() }));
  }, [workspaceParams]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleCalculate = useCallback(() => {
    const tool = calculatorData[activeCalculator];
    if (!tool) return;
    setResult(""); setError(null);

    try {
      if (activeCalculator === "date-diff") {
        setResult(dateDifference(dates.start, dates.end));
        setError(null);
        return;
      }
      const values = Object.fromEntries(tool.fields.map(field => {
        const label = field.label.toLowerCase();
        const key = activeCalculator + "-" + label.replace(/\s+/g, "-");
        return [label, nonnegativeNumber(calcValues[key] ?? field.value)];
      }));
      if (activeCalculator === "age" && (!Number.isInteger(values["birth year"]) || !Number.isInteger(values["current year"]) ||
        values["birth year"] < 1 || values["birth year"] > values["current year"] || values["current year"] > new Date().getFullYear())) {
        throw new Error("Enter valid years with birth year no later than the current year.");
      }
      if (activeCalculator === "discount" && values["discount %"] > 100) throw new Error("Discount cannot exceed 100%.");
      if (activeCalculator === "emi" && !Number.isInteger(values["tenure (months)"])) throw new Error("Tenure must be a whole number of months.");
      if (activeCalculator === "unit-converter" && (![1, 2].includes(values.from) || ![1, 2].includes(values.to)))
        throw new Error("Use 1 for metres or 2 for feet.");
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
      if (activeCalculator === "age") notify("Age calculated: " + calculated + " years.");
      setError(null);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Calculation error.");
      setResult("");
    }
  }, [calcValues, activeCalculator, dates]);

  const handleFieldChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCalcValues(previous => ({ ...previous, [name]: value }));
    setResult(""); setError(null);
  }, []);

  return (
    <ToolFrame className="py-8">
      <div className="max-w-7xl mx-auto">
        <ToolTitle className="text-3xl font-bold tracking-tight mb-6">
          Everyday Utility Tools
        </ToolTitle>
        <p className="text-muted-foreground mb-8">
          Calculators, text utilities, and QR code generator — all processing happens
          in your browser.
        </p>
        <a className="table-link" href="#exam-age">Exam Age Eligibility</a>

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

          <form className="space-y-3" onChange={() => { setResult(""); setError(null); }} onSubmit={event => { event.preventDefault(); handleCalculate(); }}>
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
              {typeof result === "number" ? formatCalculation(result) : result || "—"}
            </h3>
            <p className="text-muted-foreground mt-2" id="result-description">
              {calculatorData[activeCalculator]?.description}
            </p>
          </Card>
        )}

        <ExamAge/>
        <TextUtilities/>

        <section className="work-panel"><h2>QR Code Generator</h2><QRButton/></section>
      </div>
    </ToolFrame>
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
