import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "outline" | "underlined";
  disabled?: boolean;
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { variant = "default", error = false, className, ...props }, ref
) {
  return <input ref={ref} className={cn("ui-input flex h-10 w-full rounded-md border border-border px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50", variant === "outline" && "bg-transparent", error && "border-destructive", className)} {...props} />;
});
Input.displayName = "Input";
