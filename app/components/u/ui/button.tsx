import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "danger";
  size?: "default" | "sm" | "lg";
  disabled?: boolean;
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}) {
  const baseClasses = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

  const variantClasses: Record<string, string> = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-primary text-primary hover:bg-primary/10",
    ghost: "hover:bg-accent/10 hover:text-accent",
    danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  };

  const sizeClasses: Record<string, string> = {
    default: "h-10 py-2 px-4",
    sm: "h-8 py-1 px-3",
    lg: "h-14 py-3 px-8",
  };

  const finalClasses = cn(
    className,
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    disabled && "opacity-50 pointer-events-none"
  );

  if (asChild) {
    const Component = props.asChild;
    return <Component {...props} className={finalClasses} />;
  }

  return <button className={finalClasses} {...props} />;
}

Button.displayName = "Button";