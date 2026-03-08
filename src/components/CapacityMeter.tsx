import { cn } from "@/lib/utils";

interface CapacityMeterProps {
  percentage: number;
  label: string;
  size?: "sm" | "md" | "lg";
}

export function CapacityMeter({ percentage, label, size = "md" }: CapacityMeterProps) {
  const radius = size === "sm" ? 30 : size === "md" ? 45 : 60;
  const stroke = size === "sm" ? 5 : size === "md" ? 6 : 8;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const color =
    percentage > 80 ? "hsl(160, 84%, 39%)" :
    percentage > 50 ? "hsl(217, 91%, 53%)" :
    "hsl(38, 92%, 50%)";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg height={radius * 2} width={radius * 2} className="-rotate-90">
          <circle
            stroke="hsl(217, 33%, 14%)"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={color}
            fill="transparent"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference + " " + circumference}
            strokeDashoffset={strokeDashoffset}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-1000 ease-out"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn(
            "font-bold font-display",
            size === "sm" ? "text-sm" : size === "md" ? "text-lg" : "text-2xl"
          )}>
            {percentage}%
          </span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground text-center">{label}</span>
    </div>
  );
}
