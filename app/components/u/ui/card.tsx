import { cn } from "@/lib/utils";

export interface CardProps {
  className?: string;
  children: React.ReactNode;
}

export const Card = ({
  className,
  children,
}: CardProps) => {
  return (
    <div className={cn("ui-card rounded-md border bg-card p-6", className)}>
      {children}
    </div>
  );
};

Card.displayName = "Card";