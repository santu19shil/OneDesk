"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/u/ui/button";
import { Card } from "@/components/u/ui/card";
import { Input } from "@/components/u/ui/input";
import { useState } from "react";

// Productivity tool types
type ProductivityTool =
  | "task-planner"
  | "daily-planner"
  | "focus-timer"
  | "habit-checklist"
  | "project-planner"
  | "resume-builder";

const productivityData: Record<ProductivityTool, {
  title: string;
  description: string;
  actions: { label: string; onClick: () => void }[];
}> = {
  "task-planner": {
    title: "Task Planner",
    description: "Add, track, and manage your daily tasks",
    actions: [
      { label: "Add Task", onClick: () => alert("Add task modal") },
      { label: "Clear All", onClick: () => alert("Clear all tasks") },
    ],
  },
  "daily-planner": {
    title: "Daily Planner",
    description: "Plan your day with time slots and activities",
    actions: [
      { label: "Plan Day", onClick: () => alert("Open daily planner") },
      { label: "Reset", onClick: () => alert("Reset planner") },
    ],
  },
  "focus-timer": {
    title: "Focus Timer",
    description: "Pomodoro-style focus timer",
    actions: [
      { label: "Start 25min", onClick: () => alert("Start focus timer") },
      { label: "Reset", onClick: () => alert("Reset timer") },
    ],
  },
  "habit-checklist": {
    title: "Habit Checklist",
    description: "Track daily habits and streaks",
    actions: [
      { label: "Add Habit", onClick: () => alert("Add habit") },
      { label: "Reset Streaks", onClick: () => alert("Reset habits") },
    ],
  },
  "project-planner": {
    title: "Project Planner",
    description: "Plan projects with milestones and deadlines",
    actions: [
      { label: "Add Project", onClick: () => alert("Add project") },
      { label: "Add Milestone", onClick: () => alert("Add milestone") },
    ],
  },
  "resume-builder": {
    title: "Resume Builder",
    description: "Build a professional resume step by step",
    actions: [
      { label: "Start Resume", onClick: () => alert("Open resume builder") },
      { label: "Export PDF", onClick: () => alert("Export resume as PDF") },
    ],
  },
};

export default function ProductivityPage() {
  const [activeTool, setActiveTool] = useState<ProductivityTool>("task-planner");
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-6">
          Public Productivity Workspace
        </h1>
        <p className="text-muted-foreground mb-8">
          Temporary tools that operate in memory only. Data is lost on page reload.
        </p>

        {/* Tool Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-6">
          {Object.keys(productivityData).map((key) => (
            <Button
              key={key}
              variant={activeTool === key ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTool(key as ProductivityTool)}
              className="flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium transition-colors"
            >
              {productivityData[key as ProductivityTool].title}
            </Button>
          ))}
        </div>

        {/* Tool Interface */}
        <Card className="p-6">
          <h3 className="font-medium mb-4">{productivityData[activeTool]?.title}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {productivityData[activeTool]?.description}
          </p>

          <div>
            {productivityData[activeTool]?.actions.map((action) => (
              <Button
                key={action.label}
                variant="outline"
                size="sm"
                onClick={action.onClick}
              >
                {action.label}
              </Button>
            )) || []}
          </div>

          <p className="text-xs text-muted-foreground mt-4">
            ⚠ Data is stored temporarily in memory only. Refresh or close the page to lose
            all data. Download your work if you want to keep it.
          </p>
        </Card>

        {/* All Tools Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {Object.entries(productivityData).map(([key, data]) => (
            <Card key={key} className="h-full">
              <div className="p-4">
                <h4 className="font-medium mb-2">{data.title}</h4>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {data.description}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTool(key as ProductivityTool)}
                >
                  Use Tool
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}