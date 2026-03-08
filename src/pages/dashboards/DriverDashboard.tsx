import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { DeliveryMap } from "@/components/DeliveryMap";
import { EpodDialog } from "@/components/EpodDialog";
import { useDriverLocationTracker } from "@/hooks/useDriverLocationTracker";
import {
  MapPin, Clock, CheckCircle2, Phone, Navigation,
  Package, AlertTriangle, Camera, FileText, Timer,
  DollarSign, Star, Shield, Fuel, Coffee,
  TrendingUp, Route, Gauge, Zap, ChevronLeft, ChevronRight,
  Thermometer, Eye, Locate, CircleDot, Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const statusFlow = ["assigned", "picked_up", "in_transit", "delivered"] as const;
const statusLabels: Record<string, string> = {
  assigned: "Assigned", picked_up: "Picked Up", in_transit: "In Transit", delivered: "Delivered",
};

/* ─── Circular Gauge ─── */
function GaugeRing({ value, max, label, sublabel, color = "stroke-primary", size = 80, children }: {
  value: number; max: number; label: string; sublabel: string; color?: string; size?: number; children?: React.ReactNode;
}) {
  const pct = Math.min((value / max) * 100, 100);
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="relative flex flex-col items-center gap-1">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-secondary" strokeWidth="7" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className={color} strokeWidth="7"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {children || <span className="text-sm font-bold font-display">{label}</span>}
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-medium">{sublabel}</p>
    </div>
  );
}

function SpeedGauge({ speed }: { speed: number }) {
  return (
    <GaugeRing value={speed} max={120} label="" sublabel="km/h" color="stroke-accent" size={72}>
      <div className="text-center">
        <span className="text-lg font-bold font-display leading-none">{speed}</span>
      </div>
    </GaugeRing>
  );
}

const DriverDashboard = () => {
  const { user } = useAuth();
  useDriverLocationTracker(); // Auto-send GPS location
  const [loads, setLoads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [podOpen, setPodOpen] = useState(false);
  const [epodOpen, setEpodOpen] = useState(false);
  const [podNotes, setPodNotes] = useState("");
  const [sosOpen, setSosOpen] = useState(false);
  const [hoursDetail, setHoursDetail] = useState(false);
  const [liveSpeed, setLiveSpeed] = useState(82);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (user) fetchLoads();
  }, [user]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveSpeed(prev => Math.max(0, Math.min(120, prev + Math.floor(Math.random() * 11) - 5)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchLoads = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("loads")
        .select("*")
        .in("status", ["assigned", "picked_up", "in_transit", "delivered"])
        .order("pickup_date", { ascending: true });
      if (error) {
        toast.error("Failed to load deliveries");
        console.error("Driver loads fetch error:", error);
      }
      setLoads(data || []);
    } catch (err) {
      console.error("Driver dashboard error:", err);
      toast.error("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  const activeLoad = loads[activeIdx];
  const currentStatusIdx = activeLoad ? statusFlow.indexOf(activeLoad.status as any) : 0;

  const handleStatusUpdate = async () => {
    if (!activeLoad) return;
    const nextIdx = currentStatusIdx + 1;
    if (nextIdx >= statusFlow.length) {
      toast.success("Delivery completed! 🎉");
      return;
    }
    setConfirmOpen(true);
  };

  const confirmStatusUpdate = async () => {
    setConfirmOpen(false);
    if (!activeLoad) return;
    const nextStatus = statusFlow[currentStatusIdx + 1];
    const timestamps: Record<string, string> = {};
    if (nextStatus === "picked_up") timestamps.picked_up_at = new Date().toISOString();
    if (nextStatus === "in_transit") timestamps.in_transit_at = new Date().toISOString();
    if (nextStatus === "delivered") timestamps.delivered_at = new Date().toISOString();

    const { error } = await supabase.from("loads").update({ status: nextStatus, ...timestamps }).eq("id", activeLoad.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`Status updated: ${statusLabels[nextStatus]}`);
      fetchLoads();
      if (nextStatus === "delivered") setTimeout(() => setEpodOpen(true), 600);
    }
  };

  const handlePodSubmit = () => {
    setPodOpen(false);
    setPodNotes("");
    setEpodOpen(true);
  };

  const nextLoad = () => setActiveIdx(prev => Math.min(prev + 1, loads.length - 1));
  const prevLoad = () => setActiveIdx(prev => Math.max(prev - 1, 0));

  // Default map coords
  const mapCoords = {
    pickup: [52.3676, 4.9041] as [number, number],
    dropoff: [52.52, 13.405] as [number, number],
    current: [52.30, 9.44] as [number, number],
  };

  if (loading) {
    return (
      <AppLayout title="Dashboard" subtitle="Loading...">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (loads.length === 0) {
    return (
      <AppLayout title="Dashboard" subtitle="Good morning, driver 👋">
        <div className="glass rounded-2xl p-12 text-center">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-lg font-bold font-display mb-2">No Assigned Loads</h2>
          <p className="text-sm text-muted-foreground">You don't have any loads assigned yet. Your transport company will assign loads to you.</p>
        </div>
        {/* Quick Actions still available */}
        <div className="grid grid-cols-4 gap-2 mt-5">
          {[
            { icon: Camera, label: "POD", action: () => toast.info("No active delivery"), color: "text-primary", bg: "bg-primary/10" },
            { icon: Fuel, label: "Fuel", action: () => toast.info("Logging fuel stop..."), color: "text-warning", bg: "bg-warning/10" },
            { icon: Coffee, label: "Break", action: () => toast.success("Break timer started! ☕"), color: "text-accent", bg: "bg-accent/10" },
            { icon: Shield, label: "SOS", action: () => setSosOpen(true), color: "text-destructive", bg: "bg-destructive/10" },
          ].map(({ icon: Icon, label, action, color, bg }) => (
            <button key={label} onClick={action} className="glass-subtle rounded-xl p-3 flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all active:scale-95">
              <div className={`p-2 rounded-lg ${bg}`}><Icon className={`h-4 w-4 ${color}`} /></div>
              <span className="text-[10px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
        {/* SOS Dialog */}
        <Dialog open={sosOpen} onOpenChange={setSosOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-destructive flex items-center gap-2 font-display"><Shield className="h-5 w-5" /> Emergency SOS</DialogTitle>
              <DialogDescription>Select emergency type to alert dispatch.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-2">
              {[{ type: "Accident", icon: "🚨" }, { type: "Breakdown", icon: "🔧" }, { type: "Cargo Damage", icon: "📦" }, { type: "Medical", icon: "🏥" }].map(({ type, icon }) => (
                <button key={type} className="text-left px-4 py-4 rounded-xl bg-destructive/5 hover:bg-destructive/10 border border-destructive/20 transition-all active:scale-95"
                  onClick={() => { setSosOpen(false); toast.error(`SOS Alert sent: ${type}`); }}>
                  <span className="text-2xl mb-2 block">{icon}</span>
                  <span className="text-sm font-semibold">{type}</span>
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Dashboard" subtitle="Good morning, driver 👋">
      {/* Map */}
      <div className="glass rounded-2xl overflow-hidden mb-4 animate-fade-in">
        <div className="relative">
          <DeliveryMap pickup={mapCoords.pickup} dropoff={mapCoords.dropoff} current={mapCoords.current} className="h-[220px] md:h-[280px]" />
          <div className="absolute top-3 right-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <Clock className="h-3.5 w-3.5 text-primary" />
            {activeLoad.pickup_city} → {activeLoad.delivery_city}
          </div>
          <div className="absolute top-3 left-3 glass rounded-xl p-2">
            <SpeedGauge speed={liveSpeed} />
          </div>
        </div>
      </div>

      {/* Load Switcher */}
      <div className="glass rounded-xl p-3 mb-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <button onClick={prevLoad} disabled={activeIdx === 0} className="h-8 w-8 rounded-lg bg-secondary/80 flex items-center justify-center disabled:opacity-30 hover:bg-secondary transition-colors shrink-0">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-primary font-bold">{activeLoad.load_number}</span>
              <StatusBadge status={activeLoad.status} />
            </div>
            <p className="text-xs font-semibold truncate">{activeLoad.pickup_city} → {activeLoad.delivery_city}</p>
            <p className="text-[10px] text-muted-foreground">{activeLoad.cargo_description} · {activeLoad.weight_kg || 0} kg</p>
          </div>
          <button onClick={nextLoad} disabled={activeIdx === loads.length - 1} className="h-8 w-8 rounded-lg bg-secondary/80 flex items-center justify-center disabled:opacity-30 hover:bg-secondary transition-colors shrink-0">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Status Flow */}
      <div className="glass rounded-xl p-5 mb-5 animate-fade-in">
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-4">Delivery Progress</h3>
        <div className="flex items-center gap-1 mb-5">
          {statusFlow.map((step, i) => {
            const isActive = i === currentStatusIdx;
            const isDone = i < currentStatusIdx;
            return (
              <div key={step} className="flex-1 flex flex-col items-center gap-1.5">
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                  isDone ? "bg-primary/10 text-primary" :
                  isActive ? "gradient-primary text-primary-foreground glow-primary scale-110" :
                  "bg-secondary text-muted-foreground"
                }`}>
                  {isDone ? <CheckCircle2 className="h-4 w-4" /> :
                   isActive ? <CircleDot className="h-4 w-4" /> :
                   <span>{i + 1}</span>}
                </div>
                <span className={`text-[9px] font-medium text-center leading-tight ${isActive ? "text-primary" : isDone ? "text-primary/60" : "text-muted-foreground"}`}>
                  {statusLabels[step]}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex gap-2">
          <Button className="flex-1 gradient-primary text-primary-foreground text-sm h-11 rounded-xl font-semibold"
            onClick={handleStatusUpdate}
            disabled={currentStatusIdx >= statusFlow.length - 1}>
            {currentStatusIdx < statusFlow.length - 1
              ? `✓ Confirm ${statusLabels[statusFlow[currentStatusIdx + 1]]}`
              : "🎉 Delivered"}
          </Button>
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl border-border/30" onClick={() => toast.info("Opening navigation...")}>
            <Navigation className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl border-border/30" onClick={() => toast.info("Calling dispatcher...")}>
            <Phone className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Loads", value: String(loads.length), sub: `${loads.filter(l => l.status === "delivered").length} delivered`, color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Earnings", value: `€${loads.filter(l => l.status === "delivered").reduce((s, l) => s + (Number(l.rate) || 0), 0)}`, sub: "completed", color: "text-accent", bg: "bg-accent/10" },
          { icon: Route, label: "Active", value: String(loads.filter(l => !["delivered", "invoiced"].includes(l.status)).length), sub: "in progress", color: "text-warning", bg: "bg-warning/10" },
          { icon: Gauge, label: "Weight", value: `${activeLoad.weight_kg || 0} kg`, sub: activeLoad.cargo_description?.slice(0, 20) || "", color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, sub, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center justify-between mb-2">
              <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className={`h-4.5 w-4.5 ${color}`} />
              </div>
            </div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground leading-tight">{sub}</p>
          </div>
        ))}
      </div>

      {/* HOS + Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <button className="glass rounded-xl p-4 flex items-center gap-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer text-left" onClick={() => setHoursDetail(true)}>
          <GaugeRing value={6.33} max={9} label="6:20" sublabel="" color="stroke-warning" size={68}>
            <div className="text-center"><span className="text-xs font-bold font-display">6:20</span></div>
          </GaugeRing>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold font-display">Hours of Service</p>
            <p className="text-xs text-muted-foreground">6h 20m of 9h daily max</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-warning animate-pulse" />
              <span className="text-[10px] font-medium text-warning">Break due in 40 min</span>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
        </button>
        <div className="grid grid-cols-4 gap-2 animate-fade-in">
          {[
            { icon: Camera, label: "POD", action: () => setPodOpen(true), color: "text-primary", bg: "bg-primary/10" },
            { icon: Fuel, label: "Fuel", action: () => toast.info("Logging fuel stop..."), color: "text-warning", bg: "bg-warning/10" },
            { icon: Coffee, label: "Break", action: () => toast.success("Break timer started! ☕"), color: "text-accent", bg: "bg-accent/10" },
            { icon: Shield, label: "SOS", action: () => setSosOpen(true), color: "text-destructive", bg: "bg-destructive/10" },
          ].map(({ icon: Icon, label, action, color, bg }) => (
            <button key={label} onClick={action} className="glass-subtle rounded-xl p-3 flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all active:scale-95">
              <div className={`p-2 rounded-lg ${bg}`}><Icon className={`h-4 w-4 ${color}`} /></div>
              <span className="text-[10px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* All Loads */}
      <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in">
        <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
          <h3 className="text-sm font-semibold font-display">My Loads</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">{loads.length} total</span>
        </div>
        <div className="divide-y divide-border/10">
          {loads.map((l, i) => (
            <button key={l.id} className={`w-full text-left px-4 py-3.5 hover:bg-secondary/20 transition-all flex items-center gap-3 ${
              activeIdx === i ? "bg-primary/5 border-l-2 border-l-primary" : ""
            }`} onClick={() => setActiveIdx(i)}>
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                l.status === "in_transit" ? "gradient-primary glow-primary" : "bg-secondary"
              }`}>
                <MapPin className={`h-4 w-4 ${l.status === "in_transit" ? "text-primary-foreground" : "text-muted-foreground"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold font-display truncate">{l.pickup_city} → {l.delivery_city}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{l.cargo_description} · {l.weight_kg || 0} kg · €{l.rate || 0}</p>
              </div>
              <StatusBadge status={l.status} />
            </button>
          ))}
        </div>
      </div>

      {/* Dialogs */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Confirm Status Update</DialogTitle>
            <DialogDescription>
              Mark as <strong className="text-primary">{statusLabels[statusFlow[currentStatusIdx + 1]] || ""}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 bg-secondary/50 rounded-xl p-4">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold">{activeLoad?.load_number}</p>
              <p className="text-xs text-muted-foreground">{activeLoad?.pickup_city} → {activeLoad?.delivery_city}</p>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={confirmStatusUpdate}>
              <CheckCircle2 className="h-4 w-4 mr-1.5" /> Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={podOpen} onOpenChange={setPodOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Proof of Delivery</DialogTitle>
            <DialogDescription>Upload photo and notes for {activeLoad?.load_number}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <button className="w-full border-2 border-dashed border-border/40 rounded-xl p-8 flex flex-col items-center gap-2 hover:border-primary/40 transition-colors group">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Camera className="h-7 w-7 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">Tap to take photo</span>
            </button>
            <Textarea placeholder="Add delivery notes..." value={podNotes} onChange={(e) => setPodNotes(e.target.value)} className="bg-secondary/50 border-border/30 min-h-[80px]" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPodOpen(false)}>Cancel</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={handlePodSubmit}>
              <FileText className="h-4 w-4 mr-1" /> Submit POD
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={sosOpen} onOpenChange={setSosOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2 font-display"><Shield className="h-5 w-5" /> Emergency SOS</DialogTitle>
            <DialogDescription>Select emergency type to alert dispatch.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            {[{ type: "Accident", icon: "🚨" }, { type: "Breakdown", icon: "🔧" }, { type: "Cargo Damage", icon: "📦" }, { type: "Medical", icon: "🏥" }].map(({ type, icon }) => (
              <button key={type} className="text-left px-4 py-4 rounded-xl bg-destructive/5 hover:bg-destructive/10 border border-destructive/20 transition-all active:scale-95"
                onClick={() => { setSosOpen(false); toast.error(`SOS Alert sent: ${type}`); }}>
                <span className="text-2xl mb-2 block">{icon}</span>
                <span className="text-sm font-semibold">{type}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={hoursDetail} onOpenChange={setHoursDetail}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display"><Timer className="h-5 w-5 text-warning" /> Hours of Service</DialogTitle>
            <DialogDescription>EU driving time regulations — daily limits</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {[
              { label: "Driving Time", current: "6h 20m", max: "9h", pct: 70, color: "bg-primary" },
              { label: "Continuous Driving", current: "3h 50m", max: "4h 30m", pct: 84, color: "bg-warning" },
              { label: "Daily Rest", current: "0h", max: "11h required", pct: 0, color: "bg-accent" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium">{item.label}</span>
                  <span className="text-muted-foreground text-xs">{item.current} / {item.max}</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-3 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-700 ${item.color}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
            <div className="flex items-start gap-2 bg-warning/10 rounded-xl p-3.5 text-xs">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
              <p><strong>Reminder:</strong> 45-min break required after 4h 30m continuous driving. Next break in <strong>40 minutes</strong>.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ePOD Dialog */}
      {activeLoad && (
        <EpodDialog
          open={epodOpen}
          onOpenChange={setEpodOpen}
          loadId={activeLoad.id}
          loadNumber={activeLoad.load_number}
          onSubmitted={fetchLoads}
        />
      )}
    </AppLayout>
  );
};

export default DriverDashboard;
