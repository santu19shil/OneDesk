import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "outline" | "underlined";
  disabled?: boolean;
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>({
  variant = "default",
  error = false,
  disabled = false,
  ...props
}) {
  const baseClasses = "flex h-10 w-full rounded-md border border-border px-3 py-2 text-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

  const variantClasses: Record<string, string> = {
    default: "",
    outline: "bg-transparent border-0",
    underlined: "border-0 bg-transparent px-0 after:absolute after:left-0 after:bottom-0 after:h-0.5 after:w-0 after:transition-w-after duration-300 after:focus:after:w-full after:focus-visible:after:w-full",
  };

  const errorClasses = error ? "border-destructive text-destructive" : "";

  const finalClasses = cn(
    baseClasses,
    variantClasses[variant],
    errorClasses
  );

  return <input className={finalClasses} {...props} />;
}

Input.displayName = "Input";