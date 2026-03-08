import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { DeliveryMap } from "@/components/DeliveryMap";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  MapPin, Navigation, Clock, Fuel, Coffee, Phone,
  CheckCircle2, Circle, ArrowRight, AlertTriangle,
  Thermometer, Weight, Package, ChevronDown, ChevronUp,
  Search, Filter, Route, Zap, Shield, Timer,
  LocateFixed, Radio, TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface RouteStop {
  id: number; type: string; location: string; address: string;
  time: string; status: string; goods: string; weight: string;
  temp: string; notes: string; coords: [number, number];
}

const todayRoute = {
  totalDistance: "980 km", totalTime: "11h 30m", completed: "340 km",
  remaining: "640 km", fuelLevel: 68, nextBreakIn: "40 min",
  avgSpeed: "82 km/h", etaFinal: "21:00",
  stops: [
    { id: 1, type: "pickup", location: "Amsterdam Hub", address: "Kabelweg 12, 1014 BA Amsterdam", time: "08:00", status: "completed", goods: "12 pallets electronics", weight: "2,400 kg", temp: "Ambient", notes: "Dock 4 — ask for Jan", coords: [52.3676, 4.9041] as [number, number] },
    { id: 2, type: "dropoff", location: "Hanover Depot", address: "Industriestraße 8, 30165 Hannover", time: "12:30", status: "in-progress", goods: "12 pallets electronics", weight: "2,400 kg", temp: "Ambient", notes: "Call 30 min before arrival", coords: [52.3759, 9.7320] as [number, number] },
    { id: 3, type: "pickup", location: "Hanover Depot", address: "Industriestraße 8, 30165 Hannover", time: "13:15", status: "upcoming", goods: "8 pallets textiles", weight: "1,800 kg", temp: "Ambient", notes: "", coords: [52.3759, 9.7320] as [number, number] },
    { id: 4, type: "dropoff", location: "Berlin Depot", address: "Berliner Str. 45, 10115 Berlin", time: "17:00", status: "upcoming", goods: "8 pallets textiles", weight: "1,800 kg", temp: "Ambient", notes: "Fragile — handle with care", coords: [52.52, 13.405] as [number, number] },
    { id: 5, type: "pickup", location: "Berlin Depot", address: "Berliner Str. 45, 10115 Berlin", time: "17:45", status: "upcoming", goods: "6 pallets food", weight: "1,200 kg", temp: "2–8 °C", notes: "Temperature-controlled cargo — verify reefer", coords: [52.52, 13.405] as [number, number] },
    { id: 6, type: "dropoff", location: "Prague Warehouse", address: "Průmyslová 22, 108 00 Praha", time: "21:00", status: "upcoming", goods: "6 pallets food", weight: "1,200 kg", temp: "2–8 °C", notes: "Night delivery — use side entrance", coords: [50.0755, 14.4378] as [number, number] },
  ] as RouteStop[],
};

const currentPos: [number, number] = [52.30, 7.5];

const DriverRoutesPage = () => {
  const [expandedStop, setExpandedStop] = useState<number | null>(2);

  const activeStop = todayRoute.stops.find(s => s.status === "in-progress");
  const nextStop = todayRoute.stops.find(s => s.status === "upcoming");
  const completedCount = todayRoute.stops.filter(s => s.status === "completed").length;
  const progressPct = Math.round((completedCount / todayRoute.stops.length) * 100);

  return (
    <AppLayout title="My Route" subtitle="Today's delivery route">
      {/* Hero Map with floating overlay */}
      <div className="relative glass rounded-2xl overflow-hidden mb-6 animate-fade-in">
        <DeliveryMap
          pickup={todayRoute.stops[0].coords}
          dropoff={todayRoute.stops[todayRoute.stops.length - 1].coords}
          current={currentPos}
          className="h-[220px] md:h-[300px]"
        />
        {/* Floating ETA pill */}
        <div className="absolute top-3 right-3 glass rounded-full px-3 py-1.5 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-semibold">ETA {todayRoute.etaFinal}</span>
        </div>
        {/* Floating route info */}
        <div className="absolute bottom-3 left-3 right-3 glass rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="h-4 w-4 text-primary" />
            <div>
              <p className="text-xs font-semibold">{activeStop?.location || "En route"}</p>
              <p className="text-[10px] text-muted-foreground">{activeStop?.type === "pickup" ? "Pickup" : "Drop-off"} · {activeStop?.time}</p>
            </div>
          </div>
          <Button size="sm" className="gradient-primary text-primary-foreground text-xs h-8 rounded-lg" onClick={() => toast.info("Opening navigation...")}>
            <Navigation className="h-3.5 w-3.5 mr-1" /> Go
          </Button>
        </div>
      </div>

      {/* Bento Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon: Route, label: "Completed", value: todayRoute.completed, sub: `of ${todayRoute.totalDistance}`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Timer, label: "Remaining", value: todayRoute.remaining, sub: todayRoute.totalTime, color: "text-accent", bg: "bg-accent/10" },
          { icon: Zap, label: "Avg Speed", value: todayRoute.avgSpeed, sub: "Current trip", color: "text-warning", bg: "bg-warning/10" },
          { icon: Fuel, label: "Fuel", value: `${todayRoute.fuelLevel}%`, sub: "~450 km range", color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, sub, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`h-8 w-8 rounded-lg ${bg} flex items-center justify-center mb-2`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{sub}</p>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="glass rounded-xl p-4 mb-6 animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <LocateFixed className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Route Progress</h3>
          </div>
          <span className="text-xs font-medium text-primary">{completedCount}/{todayRoute.stops.length} stops</span>
        </div>
        <div className="relative">
          <Progress value={progressPct} className="h-3 rounded-full" />
          <div className="flex justify-between mt-2">
            {todayRoute.stops.map((stop, i) => (
              <div key={stop.id} className="flex flex-col items-center" style={{ width: `${100 / todayRoute.stops.length}%` }}>
                <div className={`h-2 w-2 rounded-full ${
                  stop.status === "completed" ? "bg-primary" :
                  stop.status === "in-progress" ? "bg-primary animate-pulse" :
                  "bg-muted-foreground/30"
                }`} />
                <span className="text-[8px] text-muted-foreground mt-0.5 hidden sm:block">{stop.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Stops Timeline */}
        <div className="lg:col-span-2 space-y-0">
          <div className="flex items-center gap-2 mb-4">
            <Radio className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Stops Timeline</h3>
          </div>
          {todayRoute.stops.map((stop, i) => {
            const isExpanded = expandedStop === stop.id;
            const isActive = stop.status === "in-progress";
            const isDone = stop.status === "completed";

            return (
              <div key={stop.id} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
                {/* Timeline connector */}
                <div className="flex flex-col items-center">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                    isDone ? "bg-primary/10 text-primary" :
                    isActive ? "gradient-primary text-primary-foreground glow-primary" :
                    "bg-secondary text-muted-foreground"
                  }`}>
                    {isDone ? <CheckCircle2 className="h-4 w-4" /> :
                     isActive ? <Navigation className="h-4 w-4" /> :
                     <Circle className="h-4 w-4" />}
                  </div>
                  {i < todayRoute.stops.length - 1 && (
                    <div className={`w-0.5 flex-1 min-h-[20px] ${isDone ? "bg-primary/40" : "bg-border/40"}`} />
                  )}
                </div>

                {/* Stop Card */}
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
                          <Button size="sm" className="flex-1 gradient-primary text-primary-foreground text-xs h-9 rounded-lg" onClick={(e) => { e.stopPropagation(); toast.info("Opening navigation..."); }}>
                            <Navigation className="h-3.5 w-3.5 mr-1" /> Navigate
                          </Button>
                          <Button size="sm" variant="outline" className="border-border/30 text-xs h-9 rounded-lg" onClick={(e) => { e.stopPropagation(); toast.info("Calling dispatcher..."); }}>
                            <Phone className="h-3.5 w-3.5 mr-1" /> Call
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right sidebar — bento widgets */}
        <div className="space-y-4">
          {/* Active Stop Hero */}
          {activeStop && (
            <div className="glass rounded-xl p-5 animate-fade-in border-primary/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <h3 className="text-sm font-semibold font-display">Active Stop</h3>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center glow-primary">
                  <MapPin className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm font-bold font-display">{activeStop.location}</p>
                  <p className="text-xs text-muted-foreground">{activeStop.type === "pickup" ? "Pickup" : "Drop-off"} · ETA {activeStop.time}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-secondary/50 rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-muted-foreground">Weight</p>
                  <p className="text-xs font-bold">{activeStop.weight}</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-muted-foreground">Temp</p>
                  <p className="text-xs font-bold">{activeStop.temp}</p>
                </div>
              </div>
              <Button className="w-full gradient-primary text-primary-foreground text-xs h-10 rounded-lg" onClick={() => toast.info("Opening navigation...")}>
                <Navigation className="h-4 w-4 mr-1" /> Start Navigation
              </Button>
            </div>
          )}

          {/* Quick Actions */}
          <div className="glass rounded-xl p-5 animate-fade-in">
            <h3 className="text-sm font-semibold font-display mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: Fuel, label: "Fuel Stop", color: "text-warning", bg: "bg-warning/10", action: () => toast.info("Logging fuel stop...") },
                { icon: Coffee, label: "Break", color: "text-accent", bg: "bg-accent/10", action: () => toast.info("Break started!") },
                { icon: Phone, label: "Dispatch", color: "text-primary", bg: "bg-primary/10", action: () => toast.info("Calling dispatcher...") },
                { icon: AlertTriangle, label: "Report", color: "text-destructive", bg: "bg-destructive/10", action: () => toast.error("Issue report coming soon") },
              ].map(({ icon: Icon, label, color, bg, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="glass-subtle rounded-xl p-3.5 flex flex-col items-center gap-2 hover:border-primary/20 transition-all active:scale-95"
                >
                  <div className={`h-9 w-9 rounded-lg ${bg} flex items-center justify-center`}>
                    <Icon className={`h-4 w-4 ${color}`} />
                  </div>
                  <span className="text-[10px] font-semibold">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Break Reminder */}
          <div className="glass rounded-xl p-5 animate-fade-in border-warning/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Coffee className="h-4 w-4 text-warning" />
                </div>
                <h3 className="text-sm font-semibold font-display">Break Due</h3>
              </div>
              <span className="text-xl font-bold font-display text-warning">{todayRoute.nextBreakIn}</span>
            </div>
            <Progress value={75} className="h-2 mb-2" />
            <p className="text-[10px] text-muted-foreground">EU regulation: 45 min after 4h 30m driving</p>
          </div>

          {/* Fuel Gauge */}
          <div className="glass rounded-xl p-5 animate-fade-in">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Fuel className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold font-display">Fuel Level</h3>
                <p className="text-[10px] text-muted-foreground">~450 km range</p>
              </div>
            </div>
            <div className="relative">
              <Progress value={todayRoute.fuelLevel} className="h-3 rounded-full" />
              <span className="absolute right-0 -top-5 text-xs font-bold">{todayRoute.fuelLevel}%</span>
            </div>
          </div>

          {/* Trip Summary Mini */}
          <div className="glass rounded-xl p-5 animate-fade-in">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold font-display">Trip Stats</h3>
            </div>
            <div className="space-y-2.5">
              {[
                { label: "Total Distance", value: todayRoute.totalDistance },
                { label: "Estimated Time", value: todayRoute.totalTime },
                { label: "Total Stops", value: `${todayRoute.stops.length} stops` },
                { label: "Cargo Loads", value: `${todayRoute.stops.filter(s => s.type === "pickup").length} pickups` },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

// Generic version for non-driver roles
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
      const matchesSearch = !search ||
        r.id.toLowerCase().includes(q) ||
        r.origin.toLowerCase().includes(q) ||
        r.destination.toLowerCase().includes(q);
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
          <div
            key={route.id}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all duration-300 animate-fade-in group cursor-pointer active:scale-[0.98]"
            style={{ animationDelay: `${i * 80}ms` }}
            onClick={() => toast.info(`${route.origin} → ${route.destination}`, { description: `Distance: ${route.distance} • ETA: ${route.eta}` })}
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

const RoutesPage = () => {
  const { role } = useAuth();
  if (role === "driver") return <DriverRoutesPage />;
  return <GenericRoutesPage />;
};

export default RoutesPage;
