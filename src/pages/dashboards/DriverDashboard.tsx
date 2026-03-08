import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { DeliveryMap } from "@/components/DeliveryMap";
import {
  MapPin, Clock, CheckCircle2, Phone, Navigation,
  Package, AlertTriangle, Camera, FileText, Timer,
  DollarSign, Star, ChevronRight, Shield, Fuel, Coffee,
  TrendingUp, Route, Gauge, Zap,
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
    eta: "2h 10m", distance: "340 km", distanceLeft: "180 km",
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
    eta: "5h 30m", distance: "350 km", distanceLeft: "350 km",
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
    eta: "4h", distance: "290 km", distanceLeft: "290 km",
  },
];

const statusFlow = ["picked-up", "in-transit", "arrived", "delivered"] as const;

/* ─── Circular Progress Ring ─── */
function ProgressRing({ value, max, label, sublabel, color = "stroke-primary", size = 80 }: {
  value: number; max: number; label: string; sublabel: string; color?: string; size?: number;
}) {
  const pct = Math.min((value / max) * 100, 100);
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-secondary" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className={color} strokeWidth="6" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <p className="text-xs font-semibold -mt-[calc(50%+6px)] mb-[calc(50%-14px)]">{label}</p>
      <p className="text-[10px] text-muted-foreground">{sublabel}</p>
    </div>
  );
}

/* ─── Main Dashboard ─── */
const DriverDashboard = () => {
  const [activeDelivery, setActiveDelivery] = useState(deliveries[0]);
  const [currentStep, setCurrentStep] = useState(1);
  const [podOpen, setPodOpen] = useState(false);
  const [podNotes, setPodNotes] = useState("");
  const [sosOpen, setSosOpen] = useState(false);
  const [hoursDetail, setHoursDetail] = useState(false);

  const handleStatusUpdate = () => {
    if (currentStep < statusFlow.length - 1) {
      setCurrentStep(currentStep + 1);
      toast.success(`Status updated: ${statusFlow[currentStep + 1].replace("-", " ")}`);
      if (currentStep + 1 === statusFlow.length - 1) setPodOpen(true);
    } else {
      toast.success("Delivery completed! 🎉");
    }
  };

  const handlePodSubmit = () => {
    setPodOpen(false);
    setPodNotes("");
    toast.success("Proof of Delivery submitted ✅");
  };

  return (
    <AppLayout title="Dashboard" subtitle="Good morning, driver 👋">

      {/* ── Hero: Active Delivery with Map ── */}
      <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in">
        <div className="relative">
          <DeliveryMap
            pickup={activeDelivery.coords.pickup}
            dropoff={activeDelivery.coords.dropoff}
            current={activeDelivery.coords.current}
            className="h-[200px] md:h-[240px]"
          />
          {/* Floating ETA pill */}
          <div className="absolute top-3 right-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <Clock className="h-3.5 w-3.5 text-primary" />
            ETA {activeDelivery.eta}
          </div>
          {/* Floating status */}
          <div className="absolute top-3 left-3">
            <StatusBadge status={activeDelivery.status} />
          </div>
        </div>

        <div className="p-4 md:p-5">
          {/* Route line */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex flex-col items-center">
              <div className="h-2.5 w-2.5 rounded-full bg-accent" />
              <div className="w-px h-5 bg-border/40" />
              <div className="h-2.5 w-2.5 rounded-full bg-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{activeDelivery.pickup}</p>
              <p className="text-sm font-semibold truncate mt-2">{activeDelivery.dropoff}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-muted-foreground">{activeDelivery.distanceLeft} left</p>
              <p className="text-xs font-mono text-primary mt-2">{activeDelivery.id}</p>
            </div>
          </div>

          {/* Status flow */}
          <div className="flex items-center gap-1 mb-3">
            {statusFlow.map((step, i) => (
              <div key={step} className="flex-1">
                <div className={`h-1.5 rounded-full transition-colors duration-500 ${i <= currentStep ? "gradient-primary" : "bg-secondary"}`} />
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground mb-4">
            {statusFlow.map((step, i) => (
              <span key={step} className={i <= currentStep ? "text-primary font-medium" : ""}>
                {step.replace("-", " ")}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button className="flex-1 gradient-primary text-primary-foreground text-xs h-9" onClick={handleStatusUpdate}>
              {currentStep < statusFlow.length - 1
                ? `Mark ${statusFlow[currentStep + 1].replace("-", " ")}`
                : "Complete"}
            </Button>
            <Button variant="outline" size="icon" className="h-9 w-9 border-border/30" onClick={() => toast.info("Opening navigation...")}>
              <Navigation className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" className="h-9 w-9 border-border/30" onClick={() => toast.info("Calling dispatcher...")}>
              <Phone className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── Bento Grid: Stats + Quick Actions ── */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {/* Deliveries */}
        <div className="glass rounded-xl p-3 flex flex-col items-center justify-center text-center animate-fade-in col-span-1">
          <div className="p-2 rounded-lg bg-primary/10 mb-1.5">
            <Package className="h-4 w-4 text-primary" />
          </div>
          <p className="text-lg font-bold font-display">5</p>
          <p className="text-[10px] text-muted-foreground">Deliveries</p>
          <p className="text-[9px] text-primary font-medium">2 done</p>
        </div>

        {/* Earnings */}
        <div className="glass rounded-xl p-3 flex flex-col items-center justify-center text-center animate-fade-in col-span-1" style={{ animationDelay: "60ms" }}>
          <div className="p-2 rounded-lg bg-accent/10 mb-1.5">
            <DollarSign className="h-4 w-4 text-accent" />
          </div>
          <p className="text-lg font-bold font-display">€185</p>
          <p className="text-[10px] text-muted-foreground">Today</p>
          <p className="text-[9px] text-accent font-medium">+€45</p>
        </div>

        {/* Hours — spans 2 cols */}
        <button
          className="glass rounded-xl p-3 col-span-2 flex items-center gap-3 hover:border-primary/20 transition-all animate-fade-in cursor-pointer"
          style={{ animationDelay: "120ms" }}
          onClick={() => setHoursDetail(true)}
        >
          <ProgressRing value={6.33} max={9} label="6h20" sublabel="" color="stroke-warning" size={56} />
          <div className="text-left flex-1 min-w-0">
            <p className="text-xs font-semibold">Hours of Service</p>
            <p className="text-[10px] text-muted-foreground">6h 20m / 9h max</p>
            <div className="flex items-center gap-1 mt-1">
              <Coffee className="h-3 w-3 text-warning" />
              <span className="text-[10px] font-medium text-warning">Break in 40m</span>
            </div>
          </div>
        </button>
      </div>

      {/* ── Quick Actions ── */}
      <div className="grid grid-cols-4 gap-2.5 mb-5">
        {[
          { icon: Camera, label: "Photo POD", action: () => setPodOpen(true), color: "text-primary", bg: "bg-primary/10" },
          { icon: Fuel, label: "Fuel Stop", action: () => toast.info("Logging fuel stop..."), color: "text-warning", bg: "bg-warning/10" },
          { icon: Coffee, label: "Break", action: () => toast.info("Break started!"), color: "text-accent", bg: "bg-accent/10" },
          { icon: Shield, label: "SOS", action: () => setSosOpen(true), color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, action, color, bg }, i) => (
          <button
            key={label}
            onClick={action}
            className="glass rounded-xl p-3 flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all group animate-fade-in"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className={`p-2 rounded-lg ${bg}`}>
              <Icon className={`h-4 w-4 ${color} group-hover:scale-110 transition-transform`} />
            </div>
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ))}
      </div>

      {/* ── Cargo Details (collapsed bento) ── */}
      {activeDelivery.notes && (
        <div className="flex items-start gap-2.5 glass rounded-xl p-3.5 mb-5 animate-fade-in">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-warning">Special Instructions</p>
            <p className="text-foreground mt-0.5">{activeDelivery.notes}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        {[
          { icon: Package, label: "Cargo", value: activeDelivery.goods },
          { icon: Gauge, label: "Weight", value: activeDelivery.weight },
          { icon: Route, label: "Distance", value: activeDelivery.distance },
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

      {/* ── Upcoming Deliveries ── */}
      <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in">
        <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Up Next</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            {deliveries.length} deliveries
          </span>
        </div>
        <div className="divide-y divide-border/10">
          {deliveries.map((d) => (
            <button
              key={d.id}
              className={`w-full text-left px-4 py-3 hover:bg-secondary/20 transition-colors flex items-center gap-3 ${
                activeDelivery.id === d.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
              }`}
              onClick={() => { setActiveDelivery(d); setCurrentStep(d.status === "in-progress" ? 1 : 0); }}
            >
              <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                d.status === "in-progress" ? "gradient-primary" : "bg-secondary"
              }`}>
                <MapPin className={`h-3.5 w-3.5 ${d.status === "in-progress" ? "text-primary-foreground" : "text-muted-foreground"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{d.pickup} → {d.dropoff}</p>
                <p className="text-[10px] text-muted-foreground">{d.time} · {d.weight}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <StatusBadge status={d.status} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Weekly Earnings ── */}
      <div className="glass rounded-2xl p-4 animate-fade-in">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">This Week</h3>
          <div className="flex items-center gap-1 text-xs text-accent font-medium">
            <TrendingUp className="h-3.5 w-3.5" />
            +12%
          </div>
        </div>
        <div className="flex items-end gap-1.5 h-20 mb-2">
          {[
            { day: "M", amount: 210, pct: 87 },
            { day: "T", amount: 185, pct: 77 },
            { day: "W", amount: 240, pct: 100 },
            { day: "T", amount: 195, pct: 81 },
            { day: "F", amount: 185, pct: 77 },
            { day: "S", amount: 0, pct: 0 },
            { day: "S", amount: 0, pct: 0 },
          ].map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full rounded-md overflow-hidden bg-secondary" style={{ height: "100%" }}>
                <div
                  className={`w-full rounded-md transition-all duration-500 ${d.pct > 0 ? "gradient-primary" : "bg-secondary"}`}
                  style={{ height: `${d.pct}%`, marginTop: `${100 - d.pct}%` }}
                />
              </div>
              <span className="text-[9px] text-muted-foreground">{d.day}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-border/20">
          <span className="text-xs text-muted-foreground">Total earnings</span>
          <span className="text-sm font-bold text-primary">€1,015</span>
        </div>
      </div>

      {/* ── Dialogs ── */}

      {/* POD */}
      <Dialog open={podOpen} onOpenChange={setPodOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Proof of Delivery</DialogTitle>
            <DialogDescription>Upload photo and notes for {activeDelivery.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <button className="w-full border-2 border-dashed border-border/40 rounded-xl p-8 flex flex-col items-center gap-2 hover:border-primary/40 transition-colors">
              <Camera className="h-8 w-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Tap to take photo</span>
            </button>
            <Textarea placeholder="Add delivery notes (optional)..." value={podNotes} onChange={(e) => setPodNotes(e.target.value)} className="bg-secondary/50 border-border/30" />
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
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Shield className="h-5 w-5" /> Emergency SOS
            </DialogTitle>
            <DialogDescription>Select the emergency type to alert dispatch.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {["Accident", "Breakdown", "Cargo Damage", "Medical Emergency"].map((type) => (
              <button
                key={type}
                className="w-full text-left px-4 py-3 rounded-lg bg-destructive/5 hover:bg-destructive/10 border border-destructive/20 transition-colors text-sm font-medium"
                onClick={() => { setSosOpen(false); toast.error(`SOS Alert sent: ${type} — Dispatch notified!`); }}
              >
                {type}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Hours Detail */}
      <Dialog open={hoursDetail} onOpenChange={setHoursDetail}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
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
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{item.label}</span>
                  <span className="text-muted-foreground">{item.current} / {item.max}</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-2.5 overflow-hidden">
                  <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
            <div className="flex items-start gap-2 bg-warning/10 rounded-lg p-3 text-xs">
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
