import { AppLayout } from "@/components/AppLayout";
import { MapPin, ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";

const routes = [
  { id: "R-001", origin: "Amsterdam", destination: "Berlin", distance: "660 km", eta: "7.5h", trucks: 3, status: "active" },
  { id: "R-002", origin: "Paris", destination: "London", distance: "460 km", eta: "6h", trucks: 2, status: "active" },
  { id: "R-003", origin: "Madrid", destination: "Lisbon", distance: "625 km", eta: "6.5h", trucks: 1, status: "active" },
  { id: "R-004", origin: "Rome", destination: "Milan", distance: "575 km", eta: "6h", trucks: 2, status: "active" },
  { id: "R-005", origin: "Vienna", destination: "Prague", distance: "330 km", eta: "4h", trucks: 1, status: "idle" },
  { id: "R-006", origin: "Hamburg", destination: "Copenhagen", distance: "310 km", eta: "3.5h", trucks: 2, status: "active" },
];

const RoutesPage = () => {
  return (
    <AppLayout title="Routes" subtitle="Route configuration and tracking">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {routes.map((route, i) => (
          <div
            key={route.id}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in group"
            style={{ animationDelay: `${i * 80}ms` }}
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
