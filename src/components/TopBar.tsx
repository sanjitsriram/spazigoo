import { useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { NotificationCenter } from "@/components/NotificationCenter";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";

interface TopBarProps {
  title: string;
  subtitle?: string;
}

const searchRoutes: Record<string, { path: string; keywords: string[] }[]> = {
  admin: [
    { path: "/", keywords: ["dashboard", "home", "overview"] },
    { path: "/drivers", keywords: ["users", "companies", "drivers", "manage"] },
    { path: "/analytics", keywords: ["analytics", "reports", "stats", "metrics"] },
  ],
  transport_company: [
    { path: "/", keywords: ["dashboard", "home", "overview"] },
    { path: "/my-drivers", keywords: ["drivers", "driver", "staff"] },
    { path: "/my-fleet", keywords: ["fleet", "trucks", "vehicles"] },
    { path: "/loads", keywords: ["loads", "shipments", "cargo"] },
    { path: "/free-space", keywords: ["space", "capacity", "available"] },
    { path: "/analytics", keywords: ["analytics", "reports", "stats"] },
  ],
  business: [
    { path: "/", keywords: ["dashboard", "home", "marketplace"] },
    { path: "/dispatch", keywords: ["find", "search", "space", "book"] },
    { path: "/shipments", keywords: ["shipments", "bookings", "tracking"] },
    { path: "/routes", keywords: ["routes", "lanes", "history"] },
    { path: "/analytics", keywords: ["analytics", "spending", "stats"] },
  ],
  driver: [
    { path: "/", keywords: ["dashboard", "home"] },
    { path: "/routes", keywords: ["route", "navigation", "map"] },
    { path: "/shipments", keywords: ["shipments", "deliveries", "loads"] },
  ],
};

export function TopBar({ title, subtitle }: TopBarProps) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { role } = useAuth();

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" || !query.trim()) return;
    const routes = searchRoutes[role || "transport_company"] || [];
    const q = query.toLowerCase();
    const match = routes.find((r) => r.keywords.some((k) => k.includes(q) || q.includes(k)));
    if (match) {
      navigate(match.path);
      setQuery("");
    }
  };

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
            placeholder="Search pages... (Enter)"
            className="w-64 pl-9 bg-secondary/50 border-border/30 h-9 text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>
        <ThemeToggle />
        <NotificationCenter />
      </div>
    </header>
  );
}
