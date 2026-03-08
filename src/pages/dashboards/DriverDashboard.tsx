import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { StatusBadge } from "@/components/StatusBadge";
import { DeliveryMap } from "@/components/DeliveryMap";
import {
  MapPin, Clock, CheckCircle2, Truck, Phone, Navigation,
  Package, AlertTriangle, Camera, FileText, Timer,
  DollarSign, Star, ChevronRight, Shield, Fuel, Coffee,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const stats = [
  { title: "Today's Deliveries", value: "5", change: "2 done", icon: CheckCircle2, accent: "primary" as const },
  { title: "Earnings Today", value: "€185", change: "+€45", icon: DollarSign, accent: "accent" as const },
  { title: "Hours Driven", value: "6h 20m", change: "2h 40m left", icon: Timer, accent: "warning" as const },
  { title: "Rating", value: "4.9", change: "⭐ Top 5%", icon: Star, accent: "accent" as const },
];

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
      if (currentStep + 1 === statusFlow.length - 1) {
        setPodOpen(true);
      }
    } else {
      toast.success("Delivery completed! 🎉");
    }
  };

  const handlePodSubmit = () => {
    setPodOpen(false);
    setPodNotes("");
    toast.success("Proof of Delivery submitted ✅");
  };

  const drivingProgress = 70; // 6h20m of 9h max

  return (
    <AppLayout title="Driver Dashboard" subtitle="Your deliveries & routes">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <KpiCard key={i} title={s.title} value={s.value} change={s.change} icon={s.icon} accentColor={s.accent} delay={i * 80} />
        ))}
      </div>

      {/* Hours of Service bar */}
      <div
        className="glass rounded-xl p-4 mb-6 cursor-pointer hover:border-primary/20 transition-all animate-fade-in"
        onClick={() => setHoursDetail(true)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-warning" />
            <span className="text-sm font-semibold">Hours of Service</span>
          </div>
          <span className="text-xs text-muted-foreground">6h 20m / 9h max</span>
        </div>
        <Progress value={drivingProgress} className="h-2" />
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-[10px] text-muted-foreground">Driving: 6h 20m</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-secondary" />
            <span className="text-[10px] text-muted-foreground">Break: 45m</span>
          </div>
          <div className="flex items-center gap-1">
            <Coffee className="h-3 w-3 text-warning" />
            <span className="text-[10px] font-medium text-warning">Break due in 40m</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-3 space-y-4">
          {/* Map */}
          <div className="glass rounded-xl overflow-hidden animate-fade-in">
            <DeliveryMap
              pickup={activeDelivery.coords.pickup}
              dropoff={activeDelivery.coords.dropoff}
              current={activeDelivery.coords.current}
              className="h-[260px] md:h-[300px]"
            />
          </div>

          {/* Current Delivery Card */}
          <div className="glass rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold">Current Delivery</h3>
                <span className="text-xs font-mono text-primary">{activeDelivery.id}</span>
              </div>
              <StatusBadge status={activeDelivery.status} />
            </div>

            {/* Route visual */}
            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className="h-3 w-3 rounded-full bg-accent border-2 border-accent" />
                  <div className="w-0.5 h-8 bg-border/40" />
                  <div className="h-3 w-3 rounded-full bg-primary border-2 border-primary" />
                </div>
                <div className="flex-1 space-y-5">
                  <div>
                    <p className="text-sm font-medium">{activeDelivery.pickup}</p>
                    <p className="text-xs text-muted-foreground">Pickup</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{activeDelivery.dropoff}</p>
                    <p className="text-xs text-muted-foreground">Drop-off · ETA {activeDelivery.eta}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cargo details grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mb-4">
              <div className="bg-secondary/50 rounded-lg p-2.5">
                <p className="text-muted-foreground">Goods</p>
                <p className="font-medium mt-0.5">{activeDelivery.goods}</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-2.5">
                <p className="text-muted-foreground">Weight</p>
                <p className="font-medium mt-0.5">{activeDelivery.weight}</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-2.5">
                <p className="text-muted-foreground">Temp</p>
                <p className="font-medium mt-0.5">{activeDelivery.temp}</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-2.5">
                <p className="text-muted-foreground">Shipper</p>
                <p className="font-medium mt-0.5">{activeDelivery.shipper}</p>
              </div>
            </div>

            {/* Special instructions */}
            {activeDelivery.notes && (
              <div className="flex items-start gap-2 bg-warning/10 rounded-lg p-3 mb-4 text-xs">
                <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-warning">Special Instructions</p>
                  <p className="text-foreground mt-0.5">{activeDelivery.notes}</p>
                </div>
              </div>
            )}

            {/* Status Flow */}
            <div className="mb-4">
              <p className="text-xs text-muted-foreground mb-2">Delivery Progress</p>
              <div className="flex items-center gap-1">
                {statusFlow.map((step, i) => (
                  <div key={step} className="flex-1 flex flex-col items-center gap-1">
                    <div className={`h-2 w-full rounded-full transition-colors ${i <= currentStep ? "bg-primary" : "bg-secondary"}`} />
                    <span className={`text-[10px] capitalize ${i <= currentStep ? "text-primary font-medium" : "text-muted-foreground"}`}>
                      {step.replace("-", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <Button className="flex-1 gradient-primary text-primary-foreground text-xs h-10" onClick={handleStatusUpdate}>
                {currentStep < statusFlow.length - 1
                  ? `Mark as ${statusFlow[currentStep + 1].replace("-", " ")}`
                  : "Complete Delivery"}
              </Button>
              <Button variant="outline" size="icon" className="h-10 w-10 border-border/30" onClick={() => toast.info("Calling dispatcher...")}>
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="h-10 w-10 border-border/30" onClick={() => toast.info("Opening navigation...")}>
                <Navigation className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in">
            {[
              { icon: Camera, label: "Photo POD", action: () => setPodOpen(true), color: "text-primary" },
              { icon: Fuel, label: "Fuel Stop", action: () => toast.info("Logging fuel stop..."), color: "text-warning" },
              { icon: Coffee, label: "Take Break", action: () => toast.info("Break started — drive safe!"), color: "text-accent" },
              { icon: Shield, label: "SOS", action: () => setSosOpen(true), color: "text-destructive" },
            ].map(({ icon: Icon, label, action, color }) => (
              <button
                key={label}
                onClick={action}
                className="glass rounded-xl p-4 flex flex-col items-center gap-2 hover:border-primary/20 transition-all group"
              >
                <Icon className={`h-5 w-5 ${color} group-hover:scale-110 transition-transform`} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column — Upcoming */}
        <div className="lg:col-span-2 space-y-4">
          {/* Route summary */}
          <div className="glass rounded-xl p-5 animate-fade-in">
            <h3 className="text-sm font-semibold mb-3">Route Summary</h3>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-lg font-bold text-primary">{activeDelivery.distanceLeft}</p>
                <p className="text-[10px] text-muted-foreground">Remaining</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{activeDelivery.eta}</p>
                <p className="text-[10px] text-muted-foreground">ETA</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{activeDelivery.distance}</p>
                <p className="text-[10px] text-muted-foreground">Total</p>
              </div>
            </div>
          </div>

          {/* Upcoming Deliveries */}
          <div className="glass rounded-xl overflow-hidden animate-fade-in">
            <div className="px-5 py-3 border-b border-border/30 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Upcoming Deliveries</h3>
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                {deliveries.length} total
              </span>
            </div>
            <div className="divide-y divide-border/10">
              {deliveries.map((d) => (
                <button
                  key={d.id}
                  className={`w-full text-left px-5 py-3.5 hover:bg-secondary/20 transition-colors flex items-center gap-3 ${
                    activeDelivery.id === d.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
                  }`}
                  onClick={() => {
                    setActiveDelivery(d);
                    setCurrentStep(d.status === "in-progress" ? 1 : 0);
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-mono text-primary">{d.id}</span>
                      <StatusBadge status={d.status} />
                    </div>
                    <p className="text-sm font-medium truncate">{d.pickup} → {d.dropoff}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{d.time} · {d.weight}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Earnings card */}
          <div className="glass rounded-xl p-5 animate-fade-in">
            <h3 className="text-sm font-semibold mb-3">Weekly Earnings</h3>
            <div className="space-y-2">
              {[
                { day: "Mon", amount: "€210", bar: 85 },
                { day: "Tue", amount: "€185", bar: 74 },
                { day: "Wed", amount: "€240", bar: 96 },
                { day: "Thu", amount: "€195", bar: 78 },
                { day: "Fri", amount: "€185", bar: 74 },
              ].map((d) => (
                <div key={d.day} className="flex items-center gap-3 text-xs">
                  <span className="w-8 text-muted-foreground">{d.day}</span>
                  <div className="flex-1 bg-secondary/50 rounded-full h-2 overflow-hidden">
                    <div className="h-full rounded-full gradient-primary" style={{ width: `${d.bar}%` }} />
                  </div>
                  <span className="font-medium w-12 text-right">{d.amount}</span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-border/30">
                <span className="text-xs text-muted-foreground">This week</span>
                <span className="text-sm font-bold text-primary">€1,015</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Proof of Delivery Dialog */}
      <Dialog open={podOpen} onOpenChange={setPodOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Proof of Delivery</DialogTitle>
            <DialogDescription>Upload photo and add delivery notes for {activeDelivery.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <button className="w-full border-2 border-dashed border-border/40 rounded-xl p-8 flex flex-col items-center gap-2 hover:border-primary/40 transition-colors">
              <Camera className="h-8 w-8 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Tap to take photo</span>
            </button>
            <Textarea
              placeholder="Add delivery notes (optional)..."
              value={podNotes}
              onChange={(e) => setPodNotes(e.target.value)}
              className="bg-secondary/50 border-border/30"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPodOpen(false)}>Cancel</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={handlePodSubmit}>
              <FileText className="h-4 w-4 mr-1" /> Submit POD
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SOS Dialog */}
      <Dialog open={sosOpen} onOpenChange={setSosOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Shield className="h-5 w-5" /> Emergency SOS
            </DialogTitle>
            <DialogDescription>Select the type of emergency to alert dispatch immediately.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {["Accident", "Breakdown", "Cargo Damage", "Medical Emergency"].map((type) => (
              <button
                key={type}
                className="w-full text-left px-4 py-3 rounded-lg bg-destructive/5 hover:bg-destructive/10 border border-destructive/20 transition-colors text-sm font-medium"
                onClick={() => {
                  setSosOpen(false);
                  toast.error(`SOS Alert sent: ${type} — Dispatch notified!`);
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Hours of Service Detail Dialog */}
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
              <p className="text-foreground">
                <strong>Reminder:</strong> You must take a 45-minute break after 4h 30m of continuous driving.
                Next mandatory break in <strong>40 minutes</strong>.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DriverDashboard;
