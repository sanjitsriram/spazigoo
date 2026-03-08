import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const shipments = [
  { id: "#SHP-4521", origin: "Amsterdam", destination: "Berlin", truck: "T-045", weight: "2,400 kg", departure: "Mar 8, 08:00", eta: "Mar 8, 18:30", status: "in-transit" },
  { id: "#SHP-4520", origin: "Paris", destination: "London", truck: "T-089", weight: "1,800 kg", departure: "Mar 7, 14:00", eta: "Mar 7, 22:00", status: "delivered" },
  { id: "#SHP-4519", origin: "Madrid", destination: "Lisbon", truck: "T-112", weight: "3,200 kg", departure: "Mar 9, 06:00", eta: "Mar 9, 14:00", status: "pending" },
  { id: "#SHP-4518", origin: "Rome", destination: "Milan", truck: "T-023", weight: "950 kg", departure: "Mar 8, 10:00", eta: "Mar 8, 16:00", status: "in-transit" },
  { id: "#SHP-4517", origin: "Vienna", destination: "Prague", truck: "T-067", weight: "1,500 kg", departure: "Mar 7, 07:00", eta: "Mar 7, 12:00", status: "delivered" },
];

const ShipmentsPage = () => {
  return (
    <AppLayout title="Shipments" subtitle="Track and manage shipments">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search shipments..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" />
        </div>
        <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
          <Filter className="h-4 w-4 mr-1" /> Filter
        </Button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block glass rounded-xl overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/30">
                {["Shipment ID", "Origin", "Destination", "Truck", "Weight", "Departure", "ETA", "Status"].map((h) => (
                  <th key={h} className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id} className="border-b border-border/20 hover:bg-secondary/20 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-mono text-primary">{s.id}</td>
                  <td className="px-5 py-3.5 text-sm">{s.origin}</td>
                  <td className="px-5 py-3.5 text-sm">{s.destination}</td>
                  <td className="px-5 py-3.5 text-sm">{s.truck}</td>
                  <td className="px-5 py-3.5 text-sm">{s.weight}</td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.departure}</td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.eta}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {shipments.map((s, i) => (
          <div
            key={s.id}
            className="glass rounded-xl p-4 animate-fade-in"
            style={{ animationDelay: `${i * 60}ms` }}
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
    </AppLayout>
  );
};

export default ShipmentsPage;
