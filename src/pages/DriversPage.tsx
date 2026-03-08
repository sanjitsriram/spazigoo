import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Star, Phone, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const allDrivers = [
  { name: "Erik Müller", phone: "+49 170 1234567", license: "CE", truck: "T-045", trip: "Amsterdam → Berlin", rating: 4.8, status: "active" },
  { name: "Sophie Martin", phone: "+33 6 12345678", license: "CE", truck: "T-089", trip: "Paris → London", rating: 4.9, status: "in-transit" },
  { name: "Carlos Garcia", phone: "+34 612 345678", license: "C", truck: "T-112", trip: "—", rating: 4.5, status: "idle" },
  { name: "Luca Romano", phone: "+39 320 1234567", license: "CE", truck: "T-023", trip: "Rome → Milan", rating: 4.7, status: "active" },
  { name: "Jan Novák", phone: "+420 777 123456", license: "CE", truck: "T-067", trip: "—", rating: 4.3, status: "idle" },
  { name: "Anna Jensen", phone: "+45 20 123456", license: "C", truck: "T-098", trip: "Hamburg → Copenhagen", rating: 4.6, status: "active" },
];

const DriversPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return allDrivers.filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = !search ||
        d.name.toLowerCase().includes(q) ||
        d.truck.toLowerCase().includes(q) ||
        d.trip.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const handleCall = (driver: typeof allDrivers[0]) => {
    toast.success(`Calling ${driver.name}...`, { description: driver.phone });
  };

  return (
    <AppLayout title="Drivers" subtitle="Driver profiles and assignments">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search drivers..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <p className="text-muted-foreground text-sm">No drivers found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((driver, i) => (
          <div
            key={driver.name}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                  {driver.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-sm font-bold font-display">{driver.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Star className="h-3 w-3 text-warning fill-warning" /> {driver.rating}
                  </p>
                </div>
              </div>
              <StatusBadge status={driver.status} />
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-1">
                  <button onClick={() => handleCall(driver)} className="flex items-center gap-1 hover:text-primary transition-colors">
                    <Phone className="h-3 w-3" /> Phone
                  </button>
                </span>
                <button onClick={() => handleCall(driver)} className="font-medium text-xs hover:text-primary transition-colors">{driver.phone}</button>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">License</span>
                <span className="font-medium">{driver.license}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Truck</span>
                <span className="font-mono text-primary text-xs">{driver.truck}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Trip</span>
                <span className="font-medium text-xs">{driver.trip}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default DriversPage;
