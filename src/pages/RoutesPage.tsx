import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { MapPin, ArrowRight, Search, Filter } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const allRoutes = [
  { id: "R-001", origin: "Amsterdam", destination: "Berlin", distance: "660 km", eta: "7.5h", trucks: 3, status: "active" },
  { id: "R-002", origin: "Paris", destination: "London", distance: "460 km", eta: "6h", trucks: 2, status: "active" },
  { id: "R-003", origin: "Madrid", destination: "Lisbon", distance: "625 km", eta: "6.5h", trucks: 1, status: "active" },
  { id: "R-004", origin: "Rome", destination: "Milan", distance: "575 km", eta: "6h", trucks: 2, status: "active" },
  { id: "R-005", origin: "Vienna", destination: "Prague", distance: "330 km", eta: "4h", trucks: 1, status: "idle" },
  { id: "R-006", origin: "Hamburg", destination: "Copenhagen", distance: "310 km", eta: "3.5h", trucks: 2, status: "active" },
];

const RoutesPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return allRoutes.filter((r) => {
      const q = search.toLowerCase();
      const matchesSearch = !search ||
        r.id.toLowerCase().includes(q) ||
        r.origin.toLowerCase().includes(q) ||
        r.destination.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const handleRouteClick = (route: typeof allRoutes[0]) => {
    toast.info(`${route.origin} → ${route.destination}`, {
      description: `Distance: ${route.distance} • ETA: ${route.eta} • ${route.trucks} truck(s) active`,
    });
  };

  return (
    <AppLayout title="Routes" subtitle="Route configuration and tracking">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search routes..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("idle")}>Idle</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <p className="text-muted-foreground text-sm">No routes found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((route, i) => (
          <div
            key={route.id}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in group cursor-pointer active:scale-[0.98]"
            style={{ animationDelay: `${i * 80}ms` }}
            onClick={() => handleRouteClick(route)}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-primary">{route.id}</span>
              <StatusBadge status={route.status} />
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex flex-col items-center">
                <MapPin className="h-4 w-4 text-accent" />
                <div className="w-px h-6 bg-border/50" />
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{route.origin}</p>
                <div className="flex items-center gap-1 my-1">
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{route.distance}</span>
                </div>
                <p className="text-sm font-semibold">{route.destination}</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm border-t border-border/20 pt-3">
              <span className="text-muted-foreground">ETA: <span className="font-medium text-foreground">{route.eta}</span></span>
              <span className="text-muted-foreground">Trucks: <span className="font-medium text-foreground">{route.trucks}</span></span>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default RoutesPage;
