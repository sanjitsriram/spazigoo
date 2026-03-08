import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Input } from "@/components/ui/input";
import {
  Search, Filter, Plus, Package, Truck, MapPin, Clock,
  ArrowRight, DollarSign, Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublishSpaceModal } from "@/components/PublishSpaceModal";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const allDispatches = [
  { id: "D-001", truck: "T-045", route: "Amsterdam → Berlin", origin: "Amsterdam", dest: "Berlin", freeUnits: 12, unitType: "pallets", departure: "Mar 9, 08:00", status: "available", price: "€480" },
  { id: "D-002", truck: "T-089", route: "Paris → London", origin: "Paris", dest: "London", freeUnits: 800, unitType: "kg", departure: "Mar 9, 14:30", status: "booked", price: "€650" },
  { id: "D-003", truck: "T-112", route: "Madrid → Lisbon", origin: "Madrid", dest: "Lisbon", freeUnits: 6, unitType: "pallets", departure: "Mar 10, 06:00", status: "available", price: "€320" },
  { id: "D-004", truck: "T-023", route: "Rome → Milan", origin: "Rome", dest: "Milan", freeUnits: 4.5, unitType: "m³", departure: "Mar 10, 10:00", status: "closed", price: "€280" },
  { id: "D-005", truck: "T-067", route: "Vienna → Prague", origin: "Vienna", dest: "Prague", freeUnits: 18, unitType: "pallets", departure: "Mar 11, 07:00", status: "available", price: "€520" },
  { id: "D-006", truck: "T-098", route: "Hamburg → Copenhagen", origin: "Hamburg", dest: "Copenhagen", freeUnits: 1200, unitType: "kg", departure: "Mar 11, 09:30", status: "available", price: "€710" },
];

const DispatchPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dispatches, setDispatches] = useState(allDispatches);

  const filtered = useMemo(() => {
    return dispatches.filter((d) => {
      const matchesSearch = !search || d.id.toLowerCase().includes(search.toLowerCase()) || d.route.toLowerCase().includes(search.toLowerCase()) || d.truck.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [dispatches, search, statusFilter]);

  const handleBook = (id: string) => {
    setDispatches((prev) => prev.map((d) => d.id === id ? { ...d, status: "booked" } : d));
    toast.success(`Space ${id} booked successfully!`);
  };

  const availableCnt = dispatches.filter(d => d.status === "available").length;
  const bookedCnt = dispatches.filter(d => d.status === "booked").length;

  return (
    <AppLayout title="Dispatch" subtitle="Publish & manage truck capacity">
      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Send, label: "Total Slots", value: String(dispatches.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Package, label: "Available", value: String(availableCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Booked", value: String(bookedCnt), color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: "€3.2K", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-1.5 rounded-lg ${bg} mb-1`}>
              <Icon className={`h-3.5 w-3.5 ${color}`} />
            </div>
            <p className="text-lg font-bold">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter + CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search dispatches..." className="pl-9 bg-secondary/50 border-border/30 w-full sm:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
                <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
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
          <Send className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No dispatches found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((d, i) => (
          <div key={d.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-primary font-semibold">{d.id}</span>
              <StatusBadge status={d.status} />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <div className="w-px h-4 bg-border/40" />
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold">{d.origin}</p>
                <p className="text-xs font-semibold mt-1.5">{d.dest}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">{d.price}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground mb-3">
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{d.freeUnits} {d.unitType}</p>
                <p>Capacity</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{d.truck}</p>
                <p>Truck</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{d.departure.split(", ")[1]}</p>
                <p>{d.departure.split(", ")[0]}</p>
              </div>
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
