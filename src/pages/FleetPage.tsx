import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Truck, Fuel, MapPin, Search, Filter, Gauge, Activity, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
      const matchesSearch = !search || t.id.toLowerCase().includes(q) || t.driver.toLowerCase().includes(q) || t.type.toLowerCase().includes(q) || t.route.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const activeCnt = allTrucks.filter(t => t.status === "active" || t.status === "in-transit").length;
  const maintCnt = allTrucks.filter(t => t.status === "maintenance").length;

  return (
    <AppLayout title="Fleet" subtitle="Manage trucks and vehicles">
      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Truck, label: "Total", value: String(allTrucks.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(activeCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: Gauge, label: "Idle", value: String(allTrucks.filter(t => t.status === "idle").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: Wrench, label: "Maintenance", value: String(maintCnt), color: "text-destructive", bg: "bg-destructive/10" },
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

      {/* Search + Filter */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search trucks..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
            <DropdownMenuItem onClick={() => setStatusFilter("in-transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("idle")}>Idle</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("maintenance")}>Maintenance</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Truck className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No trucks found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((truck, i) => (
          <div
            key={truck.id}
            className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer active:scale-[0.98]"
            style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => toast.info(`${truck.id} — ${truck.type}`, { description: `${truck.driver} · ${truck.route} · Fuel: ${truck.fuel}%` })}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                  truck.status === "active" || truck.status === "in-transit" ? "gradient-primary" : truck.status === "maintenance" ? "bg-destructive/10" : "bg-secondary"
                }`}>
                  <Truck className={`h-4 w-4 ${
                    truck.status === "active" || truck.status === "in-transit" ? "text-primary-foreground" : truck.status === "maintenance" ? "text-destructive" : "text-muted-foreground"
                  }`} />
                </div>
                <div>
                  <p className="text-sm font-bold">{truck.id}</p>
                  <p className="text-[10px] text-muted-foreground">{truck.type}</p>
                </div>
              </div>
              <StatusBadge status={truck.status} />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Driver</span>
                <span className="font-medium">{truck.driver}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Capacity</span>
                <span className="font-medium">{truck.capacity}</span>
              </div>
              {truck.route !== "—" && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Route</span>
                  <span className="font-medium">{truck.route}</span>
                </div>
              )}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-muted-foreground flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</span>
                  <span className="font-medium">{truck.fuel}%</span>
                </div>
                <Progress value={truck.fuel} className="h-1.5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default FleetPage;
