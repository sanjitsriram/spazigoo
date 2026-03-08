import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { DeliveryMap } from "@/components/DeliveryMap";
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

/* ─── Mock Data ─── */
const deliveries = [
  {
    id: "DEL-001", pickup: "Amsterdam Hub", dropoff: "Berlin Depot",
    goods: "12 pallets electronics", time: "08:00 — 14:30",
    status: "in-progress", shipper: "FastGoods Ltd",
    weight: "2,400 kg", temp: "Ambient", notes: "Fragile – handle with care",
    coords: {
      pickup: [52.3676, 4.9041] as [number, number],
      dropoff: [52.52, 13.405] as [number, number],
      current: [52.22, 9.44] as [number, number],
    },
    eta: "2h 10m", distance: "340 km", distanceLeft: "180 km", earnings: "€85",
  },
  {
    id: "DEL-002", pickup: "Berlin Depot", dropoff: "Prague Warehouse",
    goods: "8 pallets textiles", time: "15:30 — 21:00",
    status: "upcoming", shipper: "EcoShip GmbH",
    weight: "1,800 kg", temp: "Ambient", notes: "Dock B, ask for Jan",
    coords: {
      pickup: [52.52, 13.405] as [number, number],
      dropoff: [50.0755, 14.4378] as [number, number],
      current: [52.52, 13.405] as [number, number],
    },
    eta: "5h 30m", distance: "350 km", distanceLeft: "350 km", earnings: "€72",
  },
  {
    id: "DEL-003", pickup: "Prague Warehouse", dropoff: "Vienna Center",
    goods: "6 pallets food", time: "Tomorrow 06:00",
    status: "upcoming", shipper: "MedSupply SA",
    weight: "1,200 kg", temp: "2–8 °C", notes: "Temperature-controlled cargo",
    coords: {
      pickup: [50.0755, 14.4378] as [number, number],
      dropoff: [48.2082, 16.3738] as [number, number],
      current: [50.0755, 14.4378] as [number, number],
    },
    eta: "4h", distance: "290 km", distanceLeft: "290 km", earnings: "€65",
  },
];

const statusFlow = ["picked-up", "in-transit", "arrived", "delivered"] as const;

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

/* ─── Speed Indicator ─── */
function SpeedGauge({ speed }: { speed: number }) {
  return (
    <GaugeRing value={speed} max={120} label="" sublabel="km/h" color="stroke-accent" size={72}>
      <div className="text-center">
        <span className="text-lg font-bold font-display leading-none">{speed}</span>
      </div>
    </GaugeRing>
  );
}

/* ─── Main Dashboard ─── */
const DriverDashboard = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const [podOpen, setPodOpen] = useState(false);
  const [podNotes, setPodNotes] = useState("");
  const [sosOpen, setSosOpen] = useState(false);
  const [hoursDetail, setHoursDetail] = useState(false);
  const [liveSpeed, setLiveSpeed] = useState(82);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const activeDelivery = deliveries[activeIdx];

  // Simulate live speed
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveSpeed(prev => Math.max(0, Math.min(120, prev + Math.floor(Math.random() * 11) - 5)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusUpdate = () => {
    if (currentStep < statusFlow.length - 1) {
      setConfirmOpen(true);
    } else {
      toast.success("Delivery completed! 🎉");
    }
  };

  const confirmStatusUpdate = () => {
    setConfirmOpen(false);
    setCurrentStep(prev => prev + 1);
    toast.success(`Status updated: ${statusFlow[currentStep + 1].replace("-", " ")}`);
    if (currentStep + 1 === statusFlow.length - 1) {
      setTimeout(() => setPodOpen(true), 600);
    }
  };

  const handlePodSubmit = () => {
    setPodOpen(false);
    setPodNotes("");
    toast.success("Proof of Delivery submitted ✅");
  };

  const nextDelivery = () => setActiveIdx(prev => Math.min(prev + 1, deliveries.length - 1));
  const prevDelivery = () => setActiveIdx(prev => Math.max(prev - 1, 0));

  return (
    <AppLayout title="Dashboard" subtitle="Good morning, driver 👋">

      {/* ── Hero: Map ── */}
      <div className="glass rounded-2xl overflow-hidden mb-4 animate-fade-in">
        <div className="relative">
          <DeliveryMap
            pickup={activeDelivery.coords.pickup}
            dropoff={activeDelivery.coords.dropoff}
            current={activeDelivery.coords.current}
            className="h-[220px] md:h-[280px]"
          />
          {/* Floating ETA pill */}
          <div className="absolute top-3 right-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <Clock className="h-3.5 w-3.5 text-primary" />
            ETA {activeDelivery.eta}
          </div>
          {/* Live speed */}
          <div className="absolute top-3 left-3 glass rounded-xl p-2">
            <SpeedGauge speed={liveSpeed} />
          </div>
        </div>
      </div>

      {/* ── Delivery Switcher ── */}
      <div className="glass rounded-xl p-3 mb-4 animate-fade-in" style={{ animationDelay: "40ms" }}>
        <div className="flex items-center gap-3">
          <button onClick={prevDelivery} disabled={activeIdx === 0}
            className="h-8 w-8 rounded-lg bg-secondary/80 flex items-center justify-center disabled:opacity-30 hover:bg-secondary transition-colors shrink-0">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-primary font-bold">{activeDelivery.id}</span>
              <StatusBadge status={activeDelivery.status} />
            </div>
            <p className="text-xs font-semibold truncate">{activeDelivery.pickup} → {activeDelivery.dropoff}</p>
          </div>
          <button onClick={nextDelivery} disabled={activeIdx === deliveries.length - 1}
            className="h-8 w-8 rounded-lg bg-secondary/80 flex items-center justify-center disabled:opacity-30 hover:bg-secondary transition-colors shrink-0">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── Status Flow + Actions ── */}
      <div className="glass rounded-xl p-5 mb-5 animate-fade-in" style={{ animationDelay: "80ms" }}>
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-4">Delivery Progress</h3>
        <div className="flex items-center gap-1 mb-5">
          {statusFlow.map((step, i) => {
            const isActive = i === currentStep;
            const isDone = i < currentStep;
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
                  {step.replace("-", " ")}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex gap-2">
          <Button className="flex-1 gradient-primary text-primary-foreground text-sm h-11 rounded-xl font-semibold" onClick={handleStatusUpdate}>
            {currentStep < statusFlow.length - 1
              ? `✓ Confirm ${statusFlow[currentStep + 1].replace("-", " ")}`
              : "🎉 Complete Delivery"}
          </Button>
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl border-border/30" onClick={() => toast.info("Opening navigation...")}>
            <Navigation className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl border-border/30" onClick={() => toast.info("Calling dispatcher...")}>
            <Phone className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* ── Live Stats Bento ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Today", value: "5 jobs", sub: "2 done · 1 active", color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Earnings", value: "€185", sub: "+€85 in progress", color: "text-accent", bg: "bg-accent/10" },
          { icon: Route, label: "Driven", value: "340 km", sub: "640 km remaining", color: "text-warning", bg: "bg-warning/10" },
          { icon: Fuel, label: "Fuel", value: "68%", sub: "~450 km range", color: "text-destructive", bg: "bg-destructive/10" },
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

      {/* ── HOS + Quick Actions Row ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {/* Hours of Service */}
        <button
          className="glass rounded-xl p-4 flex items-center gap-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer text-left"
          onClick={() => setHoursDetail(true)}
        >
          <GaugeRing value={6.33} max={9} label="6:20" sublabel="" color="stroke-warning" size={68}>
            <div className="text-center">
              <span className="text-xs font-bold font-display">6:20</span>
            </div>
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

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-4 gap-2 animate-fade-in" style={{ animationDelay: "60ms" }}>
          {[
            { icon: Camera, label: "POD", action: () => setPodOpen(true), color: "text-primary", bg: "bg-primary/10" },
            { icon: Fuel, label: "Fuel", action: () => toast.info("Logging fuel stop..."), color: "text-warning", bg: "bg-warning/10" },
            { icon: Coffee, label: "Break", action: () => toast.success("Break timer started! ☕"), color: "text-accent", bg: "bg-accent/10" },
            { icon: Shield, label: "SOS", action: () => setSosOpen(true), color: "text-destructive", bg: "bg-destructive/10" },
          ].map(({ icon: Icon, label, action, color, bg }) => (
            <button key={label} onClick={action}
              className="glass-subtle rounded-xl p-3 flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all active:scale-95">
              <div className={`p-2 rounded-lg ${bg}`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <span className="text-[10px] font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Cargo Info ── */}
      {activeDelivery.notes && (
        <div className="flex items-start gap-2.5 glass rounded-xl p-3.5 mb-4 animate-fade-in border-warning/20">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-warning">⚠ Special Instructions</p>
            <p className="text-foreground mt-0.5">{activeDelivery.notes}</p>
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        {[
          { icon: Package, label: "Cargo", value: activeDelivery.goods },
          { icon: Gauge, label: "Weight", value: activeDelivery.weight },
          { icon: Thermometer, label: "Temp", value: activeDelivery.temp },
          { icon: Zap, label: "Shipper", value: activeDelivery.shipper },
        ].map(({ icon: Icon, label, value }, i) => (
          <div key={label} className="glass rounded-xl p-3 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
              <Icon className="h-3 w-3" />
              <span className="text-[10px]">{label}</span>
            </div>
            <p className="text-xs font-medium leading-tight">{value}</p>
          </div>
        ))}
      </div>

      {/* ── All Deliveries List ── */}
      <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in">
        <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
          <h3 className="text-sm font-semibold font-display">Today's Deliveries</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">
            {deliveries.length} total
          </span>
        </div>
        <div className="divide-y divide-border/10">
          {deliveries.map((d, i) => (
            <button key={d.id}
              className={`w-full text-left px-4 py-3.5 hover:bg-secondary/20 transition-all flex items-center gap-3 ${
                activeIdx === i ? "bg-primary/5 border-l-2 border-l-primary" : ""
              }`}
              onClick={() => { setActiveIdx(i); setCurrentStep(d.status === "in-progress" ? 1 : 0); }}>
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                d.status === "in-progress" ? "gradient-primary glow-primary" : "bg-secondary"
              }`}>
                <MapPin className={`h-4 w-4 ${d.status === "in-progress" ? "text-primary-foreground" : "text-muted-foreground"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold font-display truncate">{d.pickup} → {d.dropoff}</p>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">{d.time} · {d.weight} · {d.earnings}</p>
              </div>
              <div className="shrink-0">
                <StatusBadge status={d.status} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Weekly Earnings ── */}
      <div className="glass rounded-2xl p-4 animate-fade-in">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold font-display">Weekly Earnings</h3>
          <div className="flex items-center gap-1 text-xs text-accent font-medium">
            <TrendingUp className="h-3.5 w-3.5" /> +12%
          </div>
        </div>
        <div className="flex items-end gap-1.5 h-24 mb-2">
          {[
            { day: "Mon", amount: 210, pct: 87 },
            { day: "Tue", amount: 185, pct: 77 },
            { day: "Wed", amount: 240, pct: 100 },
            { day: "Thu", amount: 195, pct: 81 },
            { day: "Fri", amount: 185, pct: 77 },
            { day: "Sat", amount: 0, pct: 0 },
            { day: "Sun", amount: 0, pct: 0 },
          ].map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 group cursor-pointer" title={`€${d.amount}`}>
              <div className="w-full rounded-lg overflow-hidden bg-secondary relative" style={{ height: "100%" }}>
                <div
                  className={`w-full rounded-lg transition-all duration-700 ${d.pct > 0 ? "gradient-primary group-hover:opacity-80" : "bg-secondary"}`}
                  style={{ height: `${d.pct}%`, marginTop: `${100 - d.pct}%` }}
                />
              </div>
              <span className="text-[9px] text-muted-foreground font-medium">{d.day}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-border/20">
          <span className="text-xs text-muted-foreground">Total this week</span>
          <span className="text-base font-bold font-display text-primary">€1,015</span>
        </div>
      </div>

      {/* ── Dialogs ── */}

      {/* Confirm Status */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Confirm Status Update</DialogTitle>
            <DialogDescription>
              Mark delivery as <strong className="text-primary">{statusFlow[currentStep + 1]?.replace("-", " ")}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 bg-secondary/50 rounded-xl p-4">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold">{activeDelivery.id}</p>
              <p className="text-xs text-muted-foreground">{activeDelivery.pickup} → {activeDelivery.dropoff}</p>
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

      {/* POD */}
      <Dialog open={podOpen} onOpenChange={setPodOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Proof of Delivery</DialogTitle>
            <DialogDescription>Upload photo and notes for {activeDelivery.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <button className="w-full border-2 border-dashed border-border/40 rounded-xl p-8 flex flex-col items-center gap-2 hover:border-primary/40 transition-colors group">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Camera className="h-7 w-7 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">Tap to take photo</span>
              <span className="text-[10px] text-muted-foreground">or upload from gallery</span>
            </button>
            <Textarea placeholder="Add delivery notes (optional)..." value={podNotes} onChange={(e) => setPodNotes(e.target.value)}
              className="bg-secondary/50 border-border/30 min-h-[80px]" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPodOpen(false)}>Cancel</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={handlePodSubmit}>
              <FileText className="h-4 w-4 mr-1" /> Submit POD
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SOS */}
      <Dialog open={sosOpen} onOpenChange={setSosOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2 font-display">
              <Shield className="h-5 w-5" /> Emergency SOS
            </DialogTitle>
            <DialogDescription>Select the emergency type to alert dispatch immediately.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            {[
              { type: "Accident", icon: "🚨" },
              { type: "Breakdown", icon: "🔧" },
              { type: "Cargo Damage", icon: "📦" },
              { type: "Medical", icon: "🏥" },
            ].map(({ type, icon }) => (
              <button key={type}
                className="text-left px-4 py-4 rounded-xl bg-destructive/5 hover:bg-destructive/10 border border-destructive/20 transition-all active:scale-95"
                onClick={() => { setSosOpen(false); toast.error(`SOS Alert sent: ${type} — Dispatch notified!`); }}>
                <span className="text-2xl mb-2 block">{icon}</span>
                <span className="text-sm font-semibold">{type}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Hours Detail */}
      <Dialog open={hoursDetail} onOpenChange={setHoursDetail}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              <Timer className="h-5 w-5 text-warning" /> Hours of Service
            </DialogTitle>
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
              <p>
                <strong>Reminder:</strong> 45-min break required after 4h 30m continuous driving.
                Next break in <strong>40 minutes</strong>.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DriverDashboard;
