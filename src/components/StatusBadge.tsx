import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  variant?: "default" | "outline";
}

const statusConfig: Record<string, { bg: string; text: string; dot: string }> = {
  available: { bg: "bg-accent/10", text: "text-accent", dot: "bg-accent" },
  booked: { bg: "bg-primary/10", text: "text-primary", dot: "bg-primary" },
  "in-transit": { bg: "bg-warning/10", text: "text-warning", dot: "bg-warning" },
  "in-progress": { bg: "bg-warning/10", text: "text-warning", dot: "bg-warning" },
  delivered: { bg: "bg-accent/10", text: "text-accent", dot: "bg-accent" },
  completed: { bg: "bg-accent/10", text: "text-accent", dot: "bg-accent" },
  closed: { bg: "bg-muted", text: "text-muted-foreground", dot: "bg-muted-foreground" },
  active: { bg: "bg-accent/10", text: "text-accent", dot: "bg-accent" },
  idle: { bg: "bg-warning/10", text: "text-warning", dot: "bg-warning" },
  maintenance: { bg: "bg-destructive/10", text: "text-destructive", dot: "bg-destructive" },
  pending: { bg: "bg-warning/10", text: "text-warning", dot: "bg-warning" },
  upcoming: { bg: "bg-primary/10", text: "text-primary", dot: "bg-primary" },
  "picked-up": { bg: "bg-accent/10", text: "text-accent", dot: "bg-accent" },
  arrived: { bg: "bg-primary/10", text: "text-primary", dot: "bg-primary" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status.toLowerCase()] || statusConfig.closed;

  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium", config.bg, config.text)}>
      <span className={cn("h-1.5 w-1.5 rounded-full animate-pulse-slow", config.dot)} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
