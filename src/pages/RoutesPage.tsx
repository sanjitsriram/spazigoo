import { useState, useMemo, useEffect } from "react";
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
  CloudSun, Wind, Droplets, ShieldCheck, Gauge,
  Eye, Truck, MoreHorizontal, Bell,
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
  estimatedArrival?: string; distanceFromPrev?: string;
}

const initialStops: RouteStop[] = [
  { id: 1, type: "pickup", location: "Amsterdam Hub", address: "Kabelweg 12, 1014 BA Amsterdam", time: "08:00", status: "completed", goods: "12 pallets electronics", weight: "2,400 kg", temp: "Ambient", notes: "Dock 4 — ask for Jan", coords: [52.3676, 4.9041], estimatedArrival: "08:00", distanceFromPrev: "—" },
  { id: 2, type: "dropoff", location: "Hanover Depot", address: "Industriestraße 8, 30165 Hannover", time: "12:30", status: "in-progress", goods: "12 pallets electronics", weight: "2,400 kg", temp: "Ambient", notes: "Call 30 min before arrival", coords: [52.3759, 9.7320], estimatedArrival: "12:15", distanceFromPrev: "310 km" },
  { id: 3, type: "pickup", location: "Hanover Depot", address: "Industriestraße 8, 30165 Hannover", time: "13:15", status: "upcoming", goods: "8 pallets textiles", weight: "1,800 kg", temp: "Ambient", notes: "", coords: [52.3759, 9.7320], estimatedArrival: "13:15", distanceFromPrev: "0 km" },
  { id: 4, type: "dropoff", location: "Berlin Depot", address: "Berliner Str. 45, 10115 Berlin", time: "17:00", status: "upcoming", goods: "8 pallets textiles", weight: "1,800 kg", temp: "Ambient", notes: "Fragile — handle with care", coords: [52.52, 13.405], estimatedArrival: "16:45", distanceFromPrev: "290 km" },
  { id: 5, type: "pickup", location: "Berlin Depot", address: "Berliner Str. 45, 10115 Berlin", time: "17:45", status: "upcoming", goods: "6 pallets food", weight: "1,200 kg", temp: "2–8 °C", notes: "Temperature-controlled cargo — verify reefer", coords: [52.52, 13.405], estimatedArrival: "17:45", distanceFromPrev: "0 km" },
  { id: 6, type: "dropoff", location: "Prague Warehouse", address: "Průmyslová 22, 108 00 Praha", time: "21:00", status: "upcoming", goods: "6 pallets food", weight: "1,200 kg", temp: "2–8 °C", notes: "Night delivery — use side entrance", coords: [50.0755, 14.4378], estimatedArrival: "20:40", distanceFromPrev: "350 km" },
];

const routeMeta = {
  totalDistance: "980 km", totalTime: "11h 30m", completed: "340 km",
  remaining: "640 km", fuelLevel: 68, nextBreakIn: "40 min",
  avgSpeed: "82 km/h", etaFinal: "21:00",
};

const currentPos: [number, number] = [52.30, 7.5];

/* ─── HOS Timer Component ─── */
function HOSTimer() {
  const [drivingMins, setDrivingMins] = useState(245); // 4h 5m driven
  const maxDriving = 540; // 9h EU regulation
  const remainingMins = maxDriving - drivingMins;
  const h = Math.floor(remainingMins / 60);
  const m = remainingMins % 60;
  const pct = (drivingMins / maxDriving) * 100;
  const isWarning = pct > 80;

  return (
    <div className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: "100ms" }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${isWarning ? "bg-warning/10" : "bg-primary/10"}`}>
            <Timer className={`h-4 w-4 ${isWarning ? "text-warning" : "text-primary"}`} />
          </div>
          <div>
            <p className="text-xs font-semibold font-display">Hours of Service</p>
            <p className="text-[10px] text-muted-foreground">EU Regulation · 9h max</p>
          </div>
        </div>
        <div className="text-right">
          <p className={`text-lg font-bold font-display ${isWarning ? "text-warning" : "text-primary"}`}>{h}h {m}m</p>
          <p className="text-[10px] text-muted-foreground">remaining</p>
        </div>
      </div>
      <div className="relative h-2.5 bg-secondary rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${isWarning ? "bg-warning" : "bg-primary"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-1.5 text-[9px] text-muted-foreground">
        <span>{Math.floor(drivingMins / 60)}h {drivingMins % 60}m driven</span>
        <span>Break in {routeMeta.nextBreakIn}</span>
      </div>
    </div>
  );
}

/* ─── Fuel Gauge Ring ─── */
function FuelGauge({ level }: { level: number }) {
  const size = 56;
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (level / 100) * circ;
  const isLow = level < 30;
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-secondary" strokeWidth="4" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none"
            className={isLow ? "stroke-destructive" : "stroke-primary"}
            strokeWidth="4" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Fuel className={`h-4 w-4 ${isLow ? "text-destructive" : "text-primary"}`} />
        </div>
      </div>
      <p className={`text-xs font-bold mt-1 ${isLow ? "text-destructive" : "text-foreground"}`}>{level}%</p>
    </div>
  );
}

/* ═══════ Driver Routes Page ═══════ */
const DriverRoutesPage = () => {
  const [stops, setStops] = useState<RouteStop[]>(initialStops);
  const [expandedStop, setExpandedStop] = useState<number | null>(2);
  const [confirmStop, setConfirmStop] = useState<RouteStop | null>(null);
  const [liveEta, setLiveEta] = useState(routeMeta.etaFinal);
  const [viewMode, setViewMode] = useState<"timeline" | "list">("timeline");

  const activeStop = stops.find(s => s.status === "in-progress");
  const completedCount = stops.filter(s => s.status === "completed").length;
  const progressPct = Math.round((completedCount / stops.length) * 100);

  // Simulate minor ETA fluctuation
  useEffect(() => {
    const t = setInterval(() => {
      const mins = ["-5", "+0", "+3", "-2", "+5"];
      // just keep static for now, but structure supports live updates
    }, 60000);
    return () => clearInterval(t);
  }, []);

  const handleConfirmArrival = (stop: RouteStop) => setConfirmStop(stop);

  const executeConfirm = () => {
    if (!confirmStop) return;
    setStops(prev => {
      const updated = prev.map(s => s.id === confirmStop.id ? { ...s, status: "completed" } : s);
      const nextUpcoming = updated.find(s => s.status === "upcoming");
      return nextUpcoming ? updated.map(s => s.id === nextUpcoming.id ? { ...s, status: "in-progress" } : s) : updated;
    });
    toast.success(`✅ ${confirmStop.type === "pickup" ? "Pickup" : "Drop-off"} at ${confirmStop.location} confirmed!`);
    setConfirmStop(null);
  };

  const cargoSummary = useMemo(() => {
    const remaining = stops.filter(s => s.status !== "completed" && s.type === "dropoff");
    const totalWeight = remaining.reduce((sum, s) => sum + parseInt(s.weight.replace(/[^\d]/g, "")), 0);
    const tempControlled = remaining.some(s => s.temp !== "Ambient");
    return { count: remaining.length, totalWeight, tempControlled };
  }, [stops]);

  const nextBreakStop = useMemo(() => {
    const inProgressIdx = stops.findIndex(s => s.status === "in-progress");
    if (inProgressIdx >= 0 && inProgressIdx + 1 < stops.length) return stops[inProgressIdx + 1];
    return null;
  }, [stops]);

  return (
    <AppLayout title="My Route" subtitle="Today's delivery route">
      <div className="max-w-4xl mx-auto space-y-4">

        {/* ── Hero Map with floating overlays ── */}
        <div className="relative glass rounded-2xl overflow-hidden animate-fade-in">
          <DeliveryMap
            pickup={stops[0].coords}
            dropoff={stops[stops.length - 1].coords}
            current={currentPos}
            className="h-[220px] md:h-[300px]"
          />
          {/* Top-right: ETA + weather */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <div className="glass rounded-full px-3.5 py-2 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-bold">ETA {liveEta}</span>
            </div>
            <div className="glass rounded-full px-3 py-1.5 flex items-center gap-2 text-[10px]">
              <CloudSun className="h-3.5 w-3.5 text-warning" />
              <span className="font-medium">14°C</span>
              <Wind className="h-3 w-3 text-muted-foreground" />
              <span>12</span>
            </div>
          </div>
          {/* Top-left: Route ID */}
          <div className="absolute top-3 left-3 glass rounded-lg px-3 py-1.5">
            <p className="text-[10px] font-mono font-bold text-primary">ROUTE-A52-EU</p>
            <p className="text-[9px] text-muted-foreground">Amsterdam → Prague</p>
          </div>
        </div>

        {/* ── Active Stop Quick Card ── */}
        {activeStop && (
          <div className="glass rounded-xl p-4 animate-fade-in border border-primary/20" style={{ animationDelay: "40ms" }}>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shrink-0 glow-primary">
                <Navigation className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                    activeStop.type === "pickup" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                  }`}>{activeStop.type}</span>
                  <span className="text-[10px] text-muted-foreground">{activeStop.distanceFromPrev} away</span>
                </div>
                <p className="text-sm font-bold font-display truncate">{activeStop.location}</p>
                <p className="text-[10px] text-muted-foreground truncate">{activeStop.address}</p>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <Button size="sm" className="gradient-primary text-primary-foreground text-xs h-9 rounded-lg font-semibold"
                  onClick={() => toast.info("Opening turn-by-turn navigation...")}>
                  <Navigation className="h-3.5 w-3.5 mr-1" /> Navigate
                </Button>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" className="h-7 w-7 p-0 rounded-lg border-border/30"
                    onClick={() => toast.info("Calling contact...")}>
                    <Phone className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 w-7 p-0 rounded-lg border-border/30"
                    onClick={() => handleConfirmArrival(activeStop)}>
                    <CheckCircle2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Stats Bento Grid ── */}
        <div className="grid grid-cols-4 gap-3 animate-fade-in" style={{ animationDelay: "60ms" }}>
          {[
            { icon: Route, label: "Completed", value: routeMeta.completed, color: "text-primary", bg: "bg-primary/10" },
            { icon: Gauge, label: "Avg Speed", value: routeMeta.avgSpeed, color: "text-accent", bg: "bg-accent/10" },
            { icon: Clock, label: "Remaining", value: routeMeta.remaining, color: "text-warning", bg: "bg-warning/10" },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="glass rounded-xl p-3 text-center">
              <div className={`h-8 w-8 rounded-lg ${bg} flex items-center justify-center mx-auto mb-1.5`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <p className="text-sm font-bold font-display">{value}</p>
              <p className="text-[9px] text-muted-foreground">{label}</p>
            </div>
          ))}
          {/* Fuel gauge */}
          <div className="glass rounded-xl p-3 flex flex-col items-center justify-center">
            <FuelGauge level={routeMeta.fuelLevel} />
            <p className="text-[9px] text-muted-foreground mt-0.5">~450 km range</p>
          </div>
        </div>

        {/* ── HOS Timer ── */}
        <HOSTimer />

        {/* ── Route Progress Visual ── */}
        <div className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: "120ms" }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LocateFixed className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold font-display">Route Progress</h3>
            </div>
            <span className="text-xs font-bold text-primary">{completedCount}/{stops.length}</span>
          </div>
          <Progress value={progressPct} className="h-3 rounded-full mb-3" />
          {/* Mini stop dots */}
          <div className="flex items-center gap-1">
            {stops.map((stop, i) => (
              <div key={stop.id} className="flex-1 flex items-center">
                <div className={`h-3 w-3 rounded-full shrink-0 transition-all ${
                  stop.status === "completed" ? "bg-primary" :
                  stop.status === "in-progress" ? "bg-primary animate-pulse ring-2 ring-primary/30" :
                  "bg-muted-foreground/20"
                }`} />
                {i < stops.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-0.5 ${
                    stop.status === "completed" ? "bg-primary/40" : "bg-border/30"
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[9px] text-muted-foreground">{stops[0].location}</span>
            <span className="text-[9px] text-muted-foreground">{stops[stops.length - 1].location}</span>
          </div>
        </div>

        {/* ── Cargo Manifest ── */}
        <div className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: "140ms" }}>
          <div className="flex items-center gap-2 mb-3">
            <Package className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Cargo Manifest</h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-secondary/40 rounded-xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground mb-0.5">Pending Drops</p>
              <p className="text-xl font-bold font-display text-primary">{cargoSummary.count}</p>
            </div>
            <div className="bg-secondary/40 rounded-xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground mb-0.5">Total Weight</p>
              <p className="text-xl font-bold font-display">{cargoSummary.totalWeight.toLocaleString()}<span className="text-xs font-normal ml-0.5">kg</span></p>
            </div>
            <div className={`rounded-xl p-3 text-center ${cargoSummary.tempControlled ? "bg-warning/10 border border-warning/20" : "bg-secondary/40"}`}>
              <p className="text-[10px] text-muted-foreground mb-0.5">Temp Control</p>
              <p className={`text-xl font-bold font-display ${cargoSummary.tempControlled ? "text-warning" : "text-muted-foreground"}`}>
                {cargoSummary.tempControlled ? "❄️" : "—"}
              </p>
              {cargoSummary.tempControlled && (
                <p className="text-[9px] text-warning font-medium">2–8°C required</p>
              )}
            </div>
          </div>
        </div>

        {/* ── Stops Timeline ── */}
        <div className="glass rounded-2xl p-5 animate-fade-in" style={{ animationDelay: "160ms" }}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold font-display">Stops Timeline</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-bold">
                {completedCount}/{stops.length} done
              </span>
            </div>
          </div>

          <div className="space-y-0">
            {stops.map((stop, i) => {
              const isExpanded = expandedStop === stop.id;
              const isActive = stop.status === "in-progress";
              const isDone = stop.status === "completed";

              return (
                <div key={stop.id} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                  {/* Timeline rail */}
                  <div className="flex flex-col items-center w-10 shrink-0">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-500 ${
                      isDone ? "bg-primary/10 text-primary" :
                      isActive ? "gradient-primary text-primary-foreground glow-primary scale-105" :
                      "bg-secondary text-muted-foreground"
                    }`}>
                      {isDone ? <CheckCircle2 className="h-5 w-5" /> :
                       isActive ? <CircleDot className="h-5 w-5 animate-pulse" /> :
                       <span className="text-xs font-bold">{i + 1}</span>}
                    </div>
                    {i < stops.length - 1 && (
                      <div className={`w-0.5 flex-1 min-h-[20px] transition-colors duration-500 ${isDone ? "bg-primary/40" : "bg-border/30"}`} />
                    )}
                  </div>

                  {/* Stop card */}
                  <div className={`flex-1 mb-3 rounded-xl p-4 transition-all duration-300 cursor-pointer ${
                    isActive ? "glass border border-primary/30 shadow-lg shadow-primary/5" :
                    isDone ? "bg-secondary/20 border border-border/10" :
                    "glass-subtle hover:bg-secondary/30"
                  }`} onClick={() => setExpandedStop(isExpanded ? null : stop.id)}>
                    {/* Header row */}
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                          stop.type === "pickup" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                        }`}>{stop.type}</span>
                        <span className="text-[10px] text-muted-foreground font-mono">{stop.time}</span>
                        {stop.estimatedArrival && stop.estimatedArrival !== stop.time && (
                          <span className="text-[9px] text-accent font-medium">est. {stop.estimatedArrival}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {stop.temp !== "Ambient" && <Thermometer className="h-3 w-3 text-warning" />}
                        <StatusBadge status={stop.status} />
                        {isExpanded ? <ChevronUp className="h-3 w-3 text-muted-foreground" /> : <ChevronDown className="h-3 w-3 text-muted-foreground" />}
                      </div>
                    </div>

                    <p className="text-sm font-bold font-display">{stop.location}</p>
                    <p className="text-[10px] text-muted-foreground">{stop.address}</p>

                    {/* Distance badge */}
                    {stop.distanceFromPrev && stop.distanceFromPrev !== "—" && stop.distanceFromPrev !== "0 km" && (
                      <div className="mt-1.5 inline-flex items-center gap-1 text-[9px] text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">
                        <Route className="h-2.5 w-2.5" /> {stop.distanceFromPrev} from previous
                      </div>
                    )}

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-3 space-y-3 animate-fade-in">
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          {[
                            { icon: Package, label: "Goods", value: stop.goods },
                            { icon: Weight, label: "Weight", value: stop.weight },
                            { icon: Thermometer, label: "Temp", value: stop.temp },
                          ].map(({ icon: Icon, label, value }) => (
                            <div key={label} className="bg-secondary/40 rounded-lg p-2.5">
                              <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
                                <Icon className="h-3 w-3" /> <span className="text-[9px]">{label}</span>
                              </div>
                              <p className="font-medium text-[11px]">{value}</p>
                            </div>
                          ))}
                        </div>

                        {stop.notes && (
                          <div className="flex items-start gap-2 bg-warning/8 border border-warning/15 rounded-lg p-3 text-xs">
                            <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                            <p className="text-[11px]">{stop.notes}</p>
                          </div>
                        )}

                        {isActive && (
                          <div className="flex gap-2">
                            <Button size="sm" className="flex-1 gradient-primary text-primary-foreground text-xs h-10 rounded-xl font-semibold"
                              onClick={(e) => { e.stopPropagation(); handleConfirmArrival(stop); }}>
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                              Confirm {stop.type === "pickup" ? "Pickup" : "Drop-off"}
                            </Button>
                            <Button size="sm" variant="outline" className="border-border/30 h-10 rounded-xl"
                              onClick={(e) => { e.stopPropagation(); toast.info("Opening navigation..."); }}>
                              <Navigation className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="outline" className="border-border/30 h-10 rounded-xl"
                              onClick={(e) => { e.stopPropagation(); toast.info("Calling contact..."); }}>
                              <Phone className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}

                        {isDone && (
                          <div className="flex items-center gap-2 text-xs text-primary bg-primary/5 rounded-lg p-3">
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
        </div>

        {/* ── Quick Actions Footer ── */}
        <div className="grid grid-cols-3 gap-3 animate-fade-in" style={{ animationDelay: "180ms" }}>
          <Button variant="outline" className="glass h-12 rounded-xl border-border/20 flex flex-col gap-0.5"
            onClick={() => toast.info("SOS alert sent to dispatch!")}>
            <Bell className="h-4 w-4 text-destructive" />
            <span className="text-[9px]">SOS</span>
          </Button>
          <Button variant="outline" className="glass h-12 rounded-xl border-border/20 flex flex-col gap-0.5"
            onClick={() => toast.info("Break timer started — 45 min")}>
            <Coffee className="h-4 w-4 text-warning" />
            <span className="text-[9px]">Break</span>
          </Button>
          <Button variant="outline" className="glass h-12 rounded-xl border-border/20 flex flex-col gap-0.5"
            onClick={() => toast.info("Reporting issue...")}>
            <AlertTriangle className="h-4 w-4 text-accent" />
            <span className="text-[9px]">Report</span>
          </Button>
        </div>
      </div>

      {/* ── Confirm Dialog ── */}
      <Dialog open={!!confirmStop} onOpenChange={() => setConfirmStop(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              Confirm {confirmStop?.type === "pickup" ? "Pickup" : "Drop-off"}
            </DialogTitle>
            <DialogDescription>
              Confirm cargo {confirmStop?.type === "pickup" ? "picked up from" : "delivered to"} <strong>{confirmStop?.location}</strong>?
            </DialogDescription>
          </DialogHeader>
          {confirmStop && (
            <div className="space-y-3">
              <div className="bg-secondary/50 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground text-[10px]">Goods</p>
                  <p className="font-medium mt-0.5">{confirmStop.goods}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">Weight</p>
                  <p className="font-medium mt-0.5">{confirmStop.weight}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">Temperature</p>
                  <p className="font-medium mt-0.5">{confirmStop.temp}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px]">Scheduled</p>
                  <p className="font-medium mt-0.5">{confirmStop.time}</p>
                </div>
              </div>
              {confirmStop.notes && (
                <div className="flex items-start gap-2 bg-warning/10 rounded-lg p-3 text-xs">
                  <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />
                  <p>{confirmStop.notes}</p>
                </div>
              )}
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

/* ═══════ Generic Routes (non-driver) ═══════ */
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
