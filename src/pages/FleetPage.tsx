import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Truck, Fuel, MapPin, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

const allTrucks = [
  { id: "T-045", type: "Semi-Trailer", capacity: "24 pallets", driver: "Erik Müller", status: "active", route: "Amsterdam → Berlin", fuel: 72 },
  { id: "T-089", type: "Refrigerated", capacity: "18 pallets", driver: "Sophie Martin", status: "in-transit", route: "Paris → London", fuel: 58 },
  { id: "T-112", type: "Flatbed", capacity: "20 pallets", driver: "Carlos Garcia", status: "idle", route: "—", fuel: 91 },
  { id: "T-023", type: "Box Truck", capacity: "12 pallets", driver: "Luca Romano", status: "active", route: "Rome → Milan", fuel: 45 },
  { id: "T-067", type: "Semi-Trailer", capacity: "24 pallets", driver: "Jan Novák", status: "maintenance", route: "—", fuel: 33 },
  { id: "T-098", type: "Curtain-Side", capacity: "22 pallets", driver: "Anna Jensen", status: "active", route: "Hamburg → Copenhagen", fuel: 67 },
];

const FleetPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return allTrucks.filter((t) => {
      const q = search.toLowerCase();
      const matchesSearch = !search ||
        t.id.toLowerCase().includes(q) ||
        t.driver.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q) ||
        t.route.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const handleTruckClick = (truck: typeof allTrucks[0]) => {
    toast.info(`${truck.id} — ${truck.type}`, {
      description: `Driver: ${truck.driver} • Route: ${truck.route} • Fuel: ${truck.fuel}%`,
    });
  };

  return (
    <AppLayout title="Fleet Management" subtitle="Manage trucks and vehicles">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search trucks..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {statusFilter ? statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1) : "Filter"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("in-transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("idle")}>Idle</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("maintenance")}>Maintenance</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <p className="text-muted-foreground text-sm">No trucks found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((truck, i) => (
          <div
            key={truck.id}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in cursor-pointer active:scale-[0.98]"
            style={{ animationDelay: `${i * 80}ms` }}
            onClick={() => handleTruckClick(truck)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-display">{truck.id}</h3>
                  <p className="text-xs text-muted-foreground">{truck.type}</p>
                </div>
              </div>
              <StatusBadge status={truck.status} />
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Capacity</span>
                <span className="font-medium">{truck.capacity}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Driver</span>
                <span className="font-medium">{truck.driver}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Route</span>
                <span className="font-medium text-xs">{truck.route}</span>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</span>
                  <span className="font-medium">{truck.fuel}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${truck.fuel}%`,
                      backgroundColor: truck.fuel > 60 ? "hsl(152, 60%, 40%)" : truck.fuel > 30 ? "hsl(38, 92%, 50%)" : "hsl(0, 84%, 60%)",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default FleetPage;
