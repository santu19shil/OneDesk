"use client";

import { useState } from "react";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";

export function PrintJobCalculator() {
  const [pages, setPages] = useState(1);
  const [ratePerPage, setRatePerPage] = useState(10);
  const [bindingCost, setBindingCost] = useState(20);
  const [total, setTotal] = useState(0);

  const calculate = () => {
    const pageCost = ratePerPage + bindingCost;
    const totalCost = pages * pageCost;
    const perCopyCost = pageCost;
    setTotal(totalCost);
  };

  return (
    <Card className="p-6">
      <h3 className="font-medium mb-4">Print Job Cost Calculator</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Calculate printing costs for your job
      </p>

      <form>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-sm text-muted-foreground">Pages</label>
            <Input
              type="number"
              min="1"
              value={pages}
              onChange={(e) => setPages(Math.max(1, Number(e.target.value)))}
              className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Rate per Page (₹)</label>
            <Input
              type="number"
              min="0"
              value={ratePerPage}
              onChange={(e) => setRatePerPage(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Rate per page in rupees"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-sm text-muted-foreground">Binding Cost (₹)</label>
            <Input
              type="number"
              min="0"
              value={bindingCost}
              onChange={(e) => setBindingCost(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Binding cost in rupees"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Per-Copy Cost (₹)</label>
            <Input
              type="number"
              min="0"
              disabled
              value={ratePerPage + bindingCost}
              className="w-full rounded-md border border-border px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Per-copy cost in rupees"
            />
          </div>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={calculate}
            className="w-full rounded-md border border-border px-3 py-2 text-sm font-medium transition-colors"
          >
            Calculate Total
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground">Total Cost: <strong className="mono">{total}</strong> ₹</p>
          <p className="text-sm text-muted-foreground">Per-Copy Cost: <strong className="mono">{ratePerPage + bindingCost}</strong> ₹</p>
        </div>
      </Card>
    </main>
  );
}