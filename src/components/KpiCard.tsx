import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  accentColor?: "primary" | "accent" | "warning" | "destructive";
  delay?: number;
}

export function KpiCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  accentColor = "primary",
  delay = 0,
}: KpiCardProps) {
  const accentMap = {
    primary: "text-primary bg-primary/10 glow-primary",
    accent: "text-accent bg-accent/10 glow-accent",
    warning: "text-warning bg-warning/10",
    destructive: "text-destructive bg-destructive/10",
  };

  const changeColors = {
    positive: "text-accent",
    negative: "text-destructive",
    neutral: "text-muted-foreground",
  };

  return (
    <div
      className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 group animate-fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-2.5 rounded-lg", accentMap[accentColor])}>
          <Icon className="h-5 w-5" />
        </div>
        {change && (
          <span className={cn("text-xs font-medium", changeColors[changeType])}>
            {change}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold font-display mb-1 group-hover:text-gradient-primary transition-all">
        {value}
      </p>
      <p className="text-sm text-muted-foreground">{title}</p>
    </div>
  );
}
