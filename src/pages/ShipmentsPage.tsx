import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Search, Filter, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

const shipments = [
  { id: "#SHP-4521", origin: "Amsterdam", destination: "Berlin", truck: "T-045", weight: "2,400 kg", departure: "Mar 8, 08:00", eta: "Mar 8, 18:30", status: "in-transit" },
  { id: "#SHP-4520", origin: "Paris", destination: "London", truck: "T-089", weight: "1,800 kg", departure: "Mar 7, 14:00", eta: "Mar 7, 22:00", status: "delivered" },
  { id: "#SHP-4519", origin: "Madrid", destination: "Lisbon", truck: "T-112", weight: "3,200 kg", departure: "Mar 9, 06:00", eta: "Mar 9, 14:00", status: "pending" },
  { id: "#SHP-4518", origin: "Rome", destination: "Milan", truck: "T-023", weight: "950 kg", departure: "Mar 8, 10:00", eta: "Mar 8, 16:00", status: "in-transit" },
  { id: "#SHP-4517", origin: "Vienna", destination: "Prague", truck: "T-067", weight: "1,500 kg", departure: "Mar 7, 07:00", eta: "Mar 7, 12:00", status: "delivered" },
];

const ShipmentsPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedShipment, setSelectedShipment] = useState<typeof shipments[0] | null>(null);

  const filtered = useMemo(() => {
    return shipments.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch = !search ||
        s.id.toLowerCase().includes(q) ||
        s.origin.toLowerCase().includes(q) ||
        s.destination.toLowerCase().includes(q) ||
        s.truck.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const handleTrack = (s: typeof shipments[0]) => {
    if (s.status === "delivered") {
      toast.info(`${s.id} was delivered`, { description: `${s.origin} → ${s.destination}` });
    } else if (s.status === "pending") {
      toast.info(`${s.id} is pending pickup`, { description: `Scheduled: ${s.departure}` });
    } else {
      setSelectedShipment(s);
    }
  };

  return (
    <AppLayout title="Shipments" subtitle="Track and manage shipments">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search shipments..."
            className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {statusFilter ? statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1).replace("-", " ") : "Filter"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("in-transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("delivered")}>Delivered</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("pending")}>Pending</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <p className="text-muted-foreground text-sm">No shipments found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      {/* Desktop Table */}
      {filtered.length > 0 && (
        <div className="hidden md:block glass rounded-xl overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/30">
                  {["Shipment ID", "Origin", "Destination", "Truck", "Weight", "Departure", "ETA", "Status", ""].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border/20 hover:bg-secondary/20 transition-colors cursor-pointer" onClick={() => handleTrack(s)}>
                    <td className="px-5 py-3.5 text-sm font-mono text-primary">{s.id}</td>
                    <td className="px-5 py-3.5 text-sm">{s.origin}</td>
                    <td className="px-5 py-3.5 text-sm">{s.destination}</td>
                    <td className="px-5 py-3.5 text-sm">{s.truck}</td>
                    <td className="px-5 py-3.5 text-sm">{s.weight}</td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.departure}</td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.eta}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                    <td className="px-5 py-3.5">
                      <Button size="sm" variant="ghost" className="text-primary text-xs h-7" onClick={(e) => { e.stopPropagation(); handleTrack(s); }}>
                        <Eye className="h-3 w-3 mr-1" /> Track
                      </Button>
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
        {filtered.map((s, i) => (
          <div
            key={s.id}
            className="glass rounded-xl p-4 animate-fade-in cursor-pointer active:scale-[0.98] transition-transform"
            style={{ animationDelay: `${i * 60}ms` }}
            onClick={() => handleTrack(s)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-sm text-primary font-semibold">{s.id}</span>
              <StatusBadge status={s.status} />
            </div>
            <p className="text-sm font-medium mb-2">{s.origin} → {s.destination}</p>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
              <span>Truck: <span className="text-foreground font-medium">{s.truck}</span></span>
              <span>Weight: <span className="text-foreground font-medium">{s.weight}</span></span>
              <span>Dep: <span className="text-foreground font-medium">{s.departure}</span></span>
              <span>ETA: <span className="text-foreground font-medium">{s.eta}</span></span>
            </div>
          </div>
        ))}
      </div>

      {/* Shipment Detail Modal */}
      <Dialog open={!!selectedShipment} onOpenChange={() => setSelectedShipment(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border/40">
          <DialogHeader>
            <DialogTitle className="font-display">Tracking {selectedShipment?.id}</DialogTitle>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-4 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={selectedShipment.status} />
              </div>
              {/* Timeline */}
              <div className="space-y-0">
                {[
                  { label: "Picked up", location: selectedShipment.origin, done: true },
                  { label: "In Transit", location: `${selectedShipment.origin} → ${selectedShipment.destination}`, done: selectedShipment.status === "in-transit" },
                  { label: "Delivered", location: selectedShipment.destination, done: selectedShipment.status === "delivered" },
                ].map((step, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`h-3 w-3 rounded-full border-2 ${step.done ? "bg-primary border-primary" : "border-border bg-card"}`} />
                      {i < 2 && <div className={`w-0.5 h-8 ${step.done ? "bg-primary" : "bg-border"}`} />}
                    </div>
                    <div className="pb-3">
                      <p className={`text-sm font-medium ${step.done ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                      <p className="text-xs text-muted-foreground">{step.location}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="glass-subtle rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Truck</p>
                  <p className="font-mono text-primary font-medium">{selectedShipment.truck}</p>
                </div>
                <div className="glass-subtle rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Weight</p>
                  <p className="font-medium">{selectedShipment.weight}</p>
                </div>
                <div className="glass-subtle rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Departure</p>
                  <p className="font-medium">{selectedShipment.departure}</p>
                </div>
                <div className="glass-subtle rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">ETA</p>
                  <p className="font-medium">{selectedShipment.eta}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default ShipmentsPage;
