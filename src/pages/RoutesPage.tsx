import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { DeliveryMap } from "@/components/DeliveryMap";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  MapPin, Navigation, Clock, Fuel, Coffee, Phone,
  CheckCircle2, Circle, ArrowRight, AlertTriangle,
  Thermometer, Weight, Package, ChevronDown, ChevronUp,
  Search, Filter, Route, Zap, Timer,
  LocateFixed, Radio, TrendingUp, CircleDot,
  CloudSun, Wind, Droplets,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

interface RouteStop {
  id: number; type: string; location: string; address: string;
  time: string; status: string; goods: string; weight: string;
  temp: string; notes: string; coords: [number, number];
}

const initialStops: RouteStop[] = [
  { id: 1, type: "pickup", location: "Amsterdam Hub", address: "Kabelweg 12, 1014 BA Amsterdam", time: "08:00", status: "completed", goods: "12 pallets electronics", weight: "2,400 kg", temp: "Ambient", notes: "Dock 4 — ask for Jan", coords: [52.3676, 4.9041] },
  { id: 2, type: "dropoff", location: "Hanover Depot", address: "Industriestraße 8, 30165 Hannover", time: "12:30", status: "in-progress", goods: "12 pallets electronics", weight: "2,400 kg", temp: "Ambient", notes: "Call 30 min before arrival", coords: [52.3759, 9.7320] },
  { id: 3, type: "pickup", location: "Hanover Depot", address: "Industriestraße 8, 30165 Hannover", time: "13:15", status: "upcoming", goods: "8 pallets textiles", weight: "1,800 kg", temp: "Ambient", notes: "", coords: [52.3759, 9.7320] },
  { id: 4, type: "dropoff", location: "Berlin Depot", address: "Berliner Str. 45, 10115 Berlin", time: "17:00", status: "upcoming", goods: "8 pallets textiles", weight: "1,800 kg", temp: "Ambient", notes: "Fragile — handle with care", coords: [52.52, 13.405] },
  { id: 5, type: "pickup", location: "Berlin Depot", address: "Berliner Str. 45, 10115 Berlin", time: "17:45", status: "upcoming", goods: "6 pallets food", weight: "1,200 kg", temp: "2–8 °C", notes: "Temperature-controlled cargo — verify reefer", coords: [52.52, 13.405] },
  { id: 6, type: "dropoff", location: "Prague Warehouse", address: "Průmyslová 22, 108 00 Praha", time: "21:00", status: "upcoming", goods: "6 pallets food", weight: "1,200 kg", temp: "2–8 °C", notes: "Night delivery — use side entrance", coords: [50.0755, 14.4378] },
];

const routeMeta = {
  totalDistance: "980 km", totalTime: "11h 30m", completed: "340 km",
  remaining: "640 km", fuelLevel: 68, nextBreakIn: "40 min",
  avgSpeed: "82 km/h", etaFinal: "21:00",
};

const currentPos: [number, number] = [52.30, 7.5];

const DriverRoutesPage = () => {
  const [stops, setStops] = useState<RouteStop[]>(initialStops);
  const [expandedStop, setExpandedStop] = useState<number | null>(2);
  const [confirmStop, setConfirmStop] = useState<RouteStop | null>(null);

  const activeStop = stops.find(s => s.status === "in-progress");
  const completedCount = stops.filter(s => s.status === "completed").length;
  const progressPct = Math.round((completedCount / stops.length) * 100);

  const handleConfirmArrival = (stop: RouteStop) => {
    setConfirmStop(stop);
  };

  const executeConfirm = () => {
    if (!confirmStop) return;
    setStops(prev => {
      const updated = prev.map(s => {
        if (s.id === confirmStop.id) return { ...s, status: "completed" };
        return s;
      });
      // Find next upcoming and set it as in-progress
      const nextUpcoming = updated.find(s => s.status === "upcoming");
      if (nextUpcoming) {
        return updated.map(s => s.id === nextUpcoming.id ? { ...s, status: "in-progress" } : s);
      }
      return updated;
    });
    toast.success(`✅ ${confirmStop.type === "pickup" ? "Pickup" : "Drop-off"} at ${confirmStop.location} confirmed!`);
    setConfirmStop(null);
  };

  // Cargo manifest summary
  const cargoSummary = useMemo(() => {
    const remaining = stops.filter(s => s.status !== "completed" && s.type === "dropoff");
    const totalWeight = remaining.reduce((sum, s) => sum + parseInt(s.weight.replace(/[^\d]/g, "")), 0);
    const tempControlled = remaining.some(s => s.temp !== "Ambient");
    return { count: remaining.length, totalWeight, tempControlled };
  }, [stops]);

  return (
    <AppLayout title="My Route" subtitle="Today's delivery route">
      {/* Hero Map */}
      <div className="relative glass rounded-2xl overflow-hidden mb-5 animate-fade-in">
        <DeliveryMap
          pickup={stops[0].coords}
          dropoff={stops[stops.length - 1].coords}
          current={currentPos}
          className="h-[200px] md:h-[280px]"
        />
        <div className="absolute top-3 right-3 glass rounded-full px-3 py-1.5 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-semibold">ETA {routeMeta.etaFinal}</span>
        </div>
        {activeStop && (
          <div className="absolute bottom-3 left-3 right-3 glass rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                <Navigation className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{activeStop.location}</p>
                <p className="text-[10px] text-muted-foreground">{activeStop.type === "pickup" ? "Pickup" : "Drop-off"} · {activeStop.time}</p>
              </div>
            </div>
            <Button size="sm" className="gradient-primary text-primary-foreground text-xs h-8 rounded-lg shrink-0"
              onClick={() => toast.info("Opening navigation...")}>
              <Navigation className="h-3.5 w-3.5 mr-1" /> Go
            </Button>
          </div>
        )}
      </div>

      {/* Route Stats + Weather */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
        {[
          { icon: Route, label: "Done", value: routeMeta.completed, sub: `of ${routeMeta.totalDistance}`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Timer, label: "Left", value: routeMeta.remaining, sub: routeMeta.totalTime, color: "text-accent", bg: "bg-accent/10" },
          { icon: Zap, label: "Speed", value: routeMeta.avgSpeed, sub: "Average", color: "text-warning", bg: "bg-warning/10" },
          { icon: Fuel, label: "Fuel", value: `${routeMeta.fuelLevel}%`, sub: "~450 km", color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, sub, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3.5 animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`h-8 w-8 rounded-lg ${bg} flex items-center justify-center mb-2`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{sub}</p>
          </div>
        ))}
        {/* Weather widget */}
        <div className="glass rounded-xl p-3.5 animate-fade-in col-span-2 sm:col-span-1" style={{ animationDelay: "200ms" }}>
          <div className="flex items-center gap-1.5 mb-2">
            <CloudSun className="h-5 w-5 text-warning" />
          </div>
          <p className="text-lg font-bold font-display">14°C</p>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-0.5"><Wind className="h-3 w-3" />12 km/h</span>
            <span className="flex items-center gap-0.5"><Droplets className="h-3 w-3" />30%</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <LocateFixed className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Route Progress</h3>
          </div>
          <span className="text-xs font-medium text-primary">{completedCount}/{stops.length} stops</span>
        </div>
        <Progress value={progressPct} className="h-3 rounded-full mb-2" />
        <div className="flex justify-between">
          {stops.map((stop) => (
            <div key={stop.id} className="flex flex-col items-center" style={{ width: `${100 / stops.length}%` }}>
              <div className={`h-2.5 w-2.5 rounded-full transition-all ${
                stop.status === "completed" ? "bg-primary" :
                stop.status === "in-progress" ? "bg-primary animate-pulse ring-2 ring-primary/30" :
                "bg-muted-foreground/30"
              }`} />
              <span className="text-[8px] text-muted-foreground mt-1 hidden sm:block">{stop.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Cargo Manifest Summary */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-2">
          <Package className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold font-display">Cargo Manifest</h3>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-secondary/50 rounded-lg p-2.5 text-center">
            <p className="text-muted-foreground">Pending Drops</p>
            <p className="text-base font-bold font-display text-primary">{cargoSummary.count}</p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-2.5 text-center">
            <p className="text-muted-foreground">Total Weight</p>
            <p className="text-base font-bold font-display">{cargoSummary.totalWeight.toLocaleString()} kg</p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-2.5 text-center">
            <p className="text-muted-foreground">Temp Control</p>
            <p className={`text-base font-bold font-display ${cargoSummary.tempControlled ? "text-warning" : "text-muted-foreground"}`}>
              {cargoSummary.tempControlled ? "Yes ❄️" : "No"}
            </p>
          </div>
        </div>
      </div>

      {/* Stops Timeline */}
      <div className="glass rounded-2xl p-4 md:p-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <Radio className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold font-display">Stops Timeline</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium ml-auto">
            {stops.length} stops
          </span>
        </div>
        {stops.map((stop, i) => {
          const isExpanded = expandedStop === stop.id;
          const isActive = stop.status === "in-progress";
          const isDone = stop.status === "completed";

          return (
            <div key={stop.id} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex flex-col items-center">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                  isDone ? "bg-primary/10 text-primary" :
                  isActive ? "gradient-primary text-primary-foreground glow-primary" :
                  "bg-secondary text-muted-foreground"
                }`}>
                  {isDone ? <CheckCircle2 className="h-5 w-5" /> :
                   isActive ? <CircleDot className="h-5 w-5 animate-pulse" /> :
                   <Circle className="h-4 w-4" />}
                </div>
                {i < stops.length - 1 && (
                  <div className={`w-0.5 flex-1 min-h-[24px] transition-colors ${isDone ? "bg-primary/40" : "bg-border/40"}`} />
                )}
              </div>

              <div className={`flex-1 mb-3 rounded-xl p-4 transition-all cursor-pointer ${
                isActive ? "glass border-primary/30 glow-primary" :
                isDone ? "bg-secondary/30 border border-border/20" :
                "glass-subtle hover:border-border/40"
              }`} onClick={() => setExpandedStop(isExpanded ? null : stop.id)}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                      stop.type === "pickup" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                    }`}>
                      {stop.type}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">{stop.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={stop.status} />
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                  </div>
                </div>
                <p className="text-sm font-semibold font-display">{stop.location}</p>
                <p className="text-xs text-muted-foreground">{stop.address}</p>

                {isExpanded && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { icon: Package, label: "Goods", value: stop.goods },
                        { icon: Weight, label: "Weight", value: stop.weight },
                        { icon: Thermometer, label: "Temp", value: stop.temp },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} className="bg-secondary/50 rounded-lg p-2.5">
                          <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
                            <Icon className="h-3 w-3" /> {label}
                          </div>
                          <p className="font-medium">{value}</p>
                        </div>
                      ))}
                    </div>

                    {stop.notes && (
                      <div className="flex items-start gap-2 bg-warning/10 rounded-lg p-2.5 text-xs">
                        <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                        <p>{stop.notes}</p>
                      </div>
                    )}

                    {isActive && (
                      <div className="flex gap-2">
                        <Button size="sm" className="flex-1 gradient-primary text-primary-foreground text-xs h-10 rounded-lg font-semibold"
                          onClick={(e) => { e.stopPropagation(); handleConfirmArrival(stop); }}>
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Confirm {stop.type === "pickup" ? "Pickup" : "Drop-off"}
                        </Button>
                        <Button size="sm" variant="outline" className="border-border/30 text-xs h-10 rounded-lg"
                          onClick={(e) => { e.stopPropagation(); toast.info("Opening navigation..."); }}>
                          <Navigation className="h-3.5 w-3.5 mr-1" /> Nav
                        </Button>
                        <Button size="sm" variant="outline" className="border-border/30 text-xs h-10 rounded-lg"
                          onClick={(e) => { e.stopPropagation(); toast.info("Calling dispatcher..."); }}>
                          <Phone className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}

                    {isDone && (
                      <div className="flex items-center gap-2 text-xs text-primary bg-primary/5 rounded-lg p-2.5">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="font-medium">Completed at {stop.time}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirm Dialog */}
      <Dialog open={!!confirmStop} onOpenChange={() => setConfirmStop(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Confirm {confirmStop?.type === "pickup" ? "Pickup" : "Drop-off"}</DialogTitle>
            <DialogDescription>
              Confirm you have {confirmStop?.type === "pickup" ? "picked up" : "dropped off"} cargo at <strong>{confirmStop?.location}</strong>?
            </DialogDescription>
          </DialogHeader>
          {confirmStop && (
            <div className="space-y-3">
              <div className="bg-secondary/50 rounded-xl p-4 grid grid-cols-2 gap-2 text-xs">
                <div><p className="text-muted-foreground">Goods</p><p className="font-medium mt-0.5">{confirmStop.goods}</p></div>
                <div><p className="text-muted-foreground">Weight</p><p className="font-medium mt-0.5">{confirmStop.weight}</p></div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmStop(null)}>Cancel</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={executeConfirm}>
              <CheckCircle2 className="h-4 w-4 mr-1.5" /> Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

/* ─── Generic Routes (non-driver) ─── */
const GenericRoutesPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const allRoutes = [
    { id: "R-001", origin: "Amsterdam", destination: "Berlin", distance: "660 km", eta: "7.5h", trucks: 3, status: "active" },
    { id: "R-002", origin: "Paris", destination: "London", distance: "460 km", eta: "6h", trucks: 2, status: "active" },
    { id: "R-003", origin: "Madrid", destination: "Lisbon", distance: "625 km", eta: "6.5h", trucks: 1, status: "active" },
    { id: "R-004", origin: "Rome", destination: "Milan", distance: "575 km", eta: "6h", trucks: 2, status: "active" },
    { id: "R-005", origin: "Vienna", destination: "Prague", distance: "330 km", eta: "4h", trucks: 1, status: "idle" },
    { id: "R-006", origin: "Hamburg", destination: "Copenhagen", distance: "310 km", eta: "3.5h", trucks: 2, status: "active" },
  ];

  const filtered = useMemo(() => {
    return allRoutes.filter((r) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || r.id.toLowerCase().includes(q) || r.origin.toLowerCase().includes(q) || r.destination.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((route, i) => (
          <div key={route.id}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in group cursor-pointer active:scale-[0.98]"
            style={{ animationDelay: `${i * 80}ms` }}
            onClick={() => toast.info(`${route.origin} → ${route.destination}`, { description: `Distance: ${route.distance} • ETA: ${route.eta}` })}>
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

const RoutesPage = () => {
  const { role } = useAuth();
  if (role === "driver") return <DriverRoutesPage />;
  return <GenericRoutesPage />;
};

export default RoutesPage;
