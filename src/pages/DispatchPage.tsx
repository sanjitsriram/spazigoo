import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Input } from "@/components/ui/input";
import { Search, Filter, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublishSpaceModal } from "@/components/PublishSpaceModal";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const allDispatches = [
  { id: "D-001", truck: "T-045", route: "Amsterdam → Berlin", freeUnits: 12, unitType: "pallets", departure: "2026-03-09 08:00", status: "available", price: "€480" },
  { id: "D-002", truck: "T-089", route: "Paris → London", freeUnits: 800, unitType: "kg", departure: "2026-03-09 14:30", status: "booked", price: "€650" },
  { id: "D-003", truck: "T-112", route: "Madrid → Lisbon", freeUnits: 6, unitType: "pallets", departure: "2026-03-10 06:00", status: "available", price: "€320" },
  { id: "D-004", truck: "T-023", route: "Rome → Milan", freeUnits: 4.5, unitType: "m³", departure: "2026-03-10 10:00", status: "closed", price: "€280" },
  { id: "D-005", truck: "T-067", route: "Vienna → Prague", freeUnits: 18, unitType: "pallets", departure: "2026-03-11 07:00", status: "available", price: "€520" },
  { id: "D-006", truck: "T-098", route: "Hamburg → Copenhagen", freeUnits: 1200, unitType: "kg", departure: "2026-03-11 09:30", status: "available", price: "€710" },
];

const DispatchPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dispatches, setDispatches] = useState(allDispatches);

  const filtered = useMemo(() => {
    return dispatches.filter((d) => {
      const matchesSearch = !search || 
        d.id.toLowerCase().includes(search.toLowerCase()) ||
        d.route.toLowerCase().includes(search.toLowerCase()) ||
        d.truck.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [dispatches, search, statusFilter]);

  const handleBook = (id: string) => {
    setDispatches((prev) =>
      prev.map((d) => d.id === id ? { ...d, status: "booked" } : d)
    );
    toast.success(`Space ${id} booked successfully!`, {
      description: "You will receive a confirmation shortly.",
    });
  };

  return (
    <AppLayout title="Free Space Dispatch" subtitle="Publish & manage available truck capacity">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search dispatches..."
              className="pl-9 bg-secondary/50 border-border/30 w-full sm:w-64 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
                <Filter className="h-4 w-4 mr-1" /> {statusFilter ? statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1) : "Filter"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("available")}>Available</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("booked")}>Booked</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("closed")}>Closed</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <PublishSpaceModal />
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <p className="text-muted-foreground text-sm">No dispatches found matching your criteria.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>
            Clear filters
          </Button>
        </div>
      )}

      {/* Desktop Table */}
      {filtered.length > 0 && (
        <div className="hidden md:block glass rounded-xl overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/30">
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Slot ID</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Truck</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Route</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Free Capacity</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Departure</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Price</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="border-b border-border/20 hover:bg-secondary/20 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-mono text-primary">{d.id}</td>
                    <td className="px-5 py-3.5 text-sm">{d.truck}</td>
                    <td className="px-5 py-3.5 text-sm">{d.route}</td>
                    <td className="px-5 py-3.5 text-sm">
                      <span className="font-semibold">{d.freeUnits}</span>{" "}
                      <span className="text-muted-foreground">{d.unitType}</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{d.departure}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold">{d.price}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={d.status} /></td>
                    <td className="px-5 py-3.5">
                      {d.status === "available" ? (
                        <Button size="sm" variant="outline" className="border-primary/30 text-primary hover:bg-primary/10 text-xs h-7" onClick={() => handleBook(d.id)}>
                          Book
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((d, i) => (
          <div key={d.id} className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-sm text-primary font-semibold">{d.id}</span>
              <StatusBadge status={d.status} />
            </div>
            <p className="text-sm font-medium mb-1">{d.route}</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-3">
              <span>Truck: <span className="text-foreground font-medium">{d.truck}</span></span>
              <span>Capacity: <span className="text-foreground font-medium">{d.freeUnits} {d.unitType}</span></span>
              <span>Departure: <span className="text-foreground font-medium">{d.departure.split(" ")[1]}</span></span>
              <span>Price: <span className="text-foreground font-semibold">{d.price}</span></span>
            </div>
            {d.status === "available" && (
              <Button size="sm" className="w-full gradient-primary text-primary-foreground text-xs h-8" onClick={() => handleBook(d.id)}>
                Book Space
              </Button>
            )}
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default DispatchPage;
