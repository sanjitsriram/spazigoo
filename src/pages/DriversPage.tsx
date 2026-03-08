import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Star, Phone, Search, Filter, Users, Activity, Award, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const allDrivers = [
  { name: "Erik Müller", phone: "+49 170 1234567", license: "CE", truck: "T-045", trip: "Amsterdam → Berlin", rating: 4.8, status: "active", deliveries: 142 },
  { name: "Sophie Martin", phone: "+33 6 12345678", license: "CE", truck: "T-089", trip: "Paris → London", rating: 4.9, status: "in-transit", deliveries: 198 },
  { name: "Carlos Garcia", phone: "+34 612 345678", license: "C", truck: "T-112", trip: "—", rating: 4.5, status: "idle", deliveries: 87 },
  { name: "Luca Romano", phone: "+39 320 1234567", license: "CE", truck: "T-023", trip: "Rome → Milan", rating: 4.7, status: "active", deliveries: 156 },
  { name: "Jan Novák", phone: "+420 777 123456", license: "CE", truck: "T-067", trip: "—", rating: 4.3, status: "idle", deliveries: 63 },
  { name: "Anna Jensen", phone: "+45 20 123456", license: "C", truck: "T-098", trip: "Hamburg → Copenhagen", rating: 4.6, status: "active", deliveries: 121 },
];

const DriversPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return allDrivers.filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.name.toLowerCase().includes(q) || d.truck.toLowerCase().includes(q) || d.trip.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const activeCnt = allDrivers.filter(d => d.status === "active" || d.status === "in-transit").length;
  const avgRating = (allDrivers.reduce((sum, d) => sum + d.rating, 0) / allDrivers.length).toFixed(1);

  return (
    <AppLayout title="Drivers" subtitle="Driver profiles and assignments">
      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total", value: String(allDrivers.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(activeCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: Star, label: "Avg Rating", value: avgRating, color: "text-warning", bg: "bg-warning/10" },
          { icon: Award, label: "Top Driver", value: "SM", color: "text-primary", bg: "bg-primary/10" },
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
          <Input placeholder="Search drivers..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No drivers found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((driver, i) => (
          <div key={driver.name} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {driver.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-sm font-bold">{driver.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-0.5">
                      <Star className="h-3 w-3 text-warning fill-warning" />
                      <span className="text-[10px] font-medium">{driver.rating}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">· {driver.deliveries} trips</span>
                  </div>
                </div>
              </div>
              <StatusBadge status={driver.status} />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">License</span>
                <span className="font-medium">{driver.license}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Truck</span>
                <span className="font-mono text-primary">{driver.truck}</span>
              </div>
              {driver.trip !== "—" && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Trip</span>
                  <span className="font-medium">{driver.trip}</span>
                </div>
              )}
            </div>

            <div className="mt-3 pt-3 border-t border-border/20">
              <Button variant="outline" size="sm" className="w-full text-xs h-8 border-border/30" onClick={() => toast.success(`Calling ${driver.name}...`, { description: driver.phone })}>
                <Phone className="h-3.5 w-3.5 mr-1" /> Call Driver
              </Button>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default DriversPage;
