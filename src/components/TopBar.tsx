import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NotificationCenter } from "@/components/NotificationCenter";

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export function TopBar({ title, subtitle }: TopBarProps) {
  return (
    <header className="h-14 md:h-16 flex items-center justify-between px-4 md:px-6 border-b border-border/30 glass-subtle">
      <div>
        <h1 className="text-base md:text-lg font-bold font-display">{title}</h1>
        {subtitle && <p className="text-[10px] md:text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search shipments, trucks..."
            className="w-64 pl-9 bg-secondary/50 border-border/30 h-9 text-sm"
          />
        </div>
        <NotificationCenter />
      </div>
    </header>
  );
}
