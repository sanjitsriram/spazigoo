import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { StatusBadge } from "@/components/StatusBadge";
import { MapPin, Clock, CheckCircle2, Truck, Phone, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const stats = [
  { title: "Today's Deliveries", value: "5", change: "2 done", icon: CheckCircle2 },
  { title: "Distance Left", value: "340 km", change: "ETA 4h", icon: Navigation },
  { title: "This Week", value: "18", change: "+3", icon: Truck },
  { title: "On-Time Rate", value: "96%", change: "+2%", icon: Clock },
];

const deliveries = [
  { id: "DEL-001", pickup: "Amsterdam Hub", dropoff: "Berlin Depot", goods: "12 pallets electronics", time: "08:00 — 14:30", status: "in-progress", shipper: "FastGoods Ltd" },
  { id: "DEL-002", pickup: "Berlin Depot", dropoff: "Prague Warehouse", goods: "8 pallets textiles", time: "15:30 — 21:00", status: "upcoming", shipper: "EcoShip GmbH" },
  { id: "DEL-003", pickup: "Prague Warehouse", dropoff: "Vienna Center", goods: "6 pallets food", time: "Tomorrow 06:00", status: "upcoming", shipper: "MedSupply SA" },
];

const statusFlow = ["picked-up", "in-transit", "arrived", "delivered"] as const;

const DriverDashboard = () => {
  const [activeDelivery, setActiveDelivery] = useState(deliveries[0]);
  const [currentStep, setCurrentStep] = useState(1); // in-transit

  const handleStatusUpdate = () => {
    if (currentStep < statusFlow.length - 1) {
      setCurrentStep(currentStep + 1);
      toast.success(`Status updated: ${statusFlow[currentStep + 1].replace("-", " ")}`);
    } else {
      toast.success("Delivery completed! 🎉");
    }
  };

  return (
    <AppLayout title="Driver Dashboard" subtitle="Your deliveries & routes">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <KpiCard key={i} title={s.title} value={s.value} change={s.change} icon={<s.icon className="h-5 w-5" />} />
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Current Delivery */}
        <div className="lg:col-span-3 space-y-4">
          <div className="glass rounded-xl p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold">Current Delivery</h3>
                <span className="text-xs font-mono text-primary">{activeDelivery.id}</span>
              </div>
              <StatusBadge status={activeDelivery.status} />
            </div>

            {/* Route Info */}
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
                    <p className="text-xs text-muted-foreground">Drop-off</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-4">
              <div className="bg-secondary/50 rounded-lg p-3">
                <p className="text-muted-foreground">Goods</p>
                <p className="font-medium mt-0.5">{activeDelivery.goods}</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-3">
                <p className="text-muted-foreground">Shipper</p>
                <p className="font-medium mt-0.5">{activeDelivery.shipper}</p>
              </div>
            </div>

            {/* Status Flow */}
            <div className="mb-4">
              <p className="text-xs text-muted-foreground mb-2">Delivery Progress</p>
              <div className="flex items-center gap-1">
                {statusFlow.map((step, i) => (
                  <div key={step} className="flex-1 flex flex-col items-center gap-1">
                    <div className={`h-2 w-full rounded-full ${i <= currentStep ? "bg-primary" : "bg-secondary"}`} />
                    <span className={`text-[10px] capitalize ${i <= currentStep ? "text-primary font-medium" : "text-muted-foreground"}`}>
                      {step.replace("-", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1 gradient-primary text-primary-foreground text-xs h-9" onClick={handleStatusUpdate}>
                {currentStep < statusFlow.length - 1 ? `Mark as ${statusFlow[currentStep + 1].replace("-", " ")}` : "Complete Delivery"}
              </Button>
              <Button variant="outline" size="icon" className="h-9 w-9 border-border/30" onClick={() => toast.info("Calling dispatcher...")}>
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="h-9 w-9 border-border/30" onClick={() => toast.info("Opening navigation...")}>
                <Navigation className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Upcoming Deliveries */}
        <div className="lg:col-span-2 glass rounded-xl overflow-hidden animate-fade-in">
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-sm font-semibold">Upcoming Deliveries</h3>
          </div>
          <div className="divide-y divide-border/10">
            {deliveries.map((d, i) => (
              <button
                key={d.id}
                className={`w-full text-left px-5 py-3.5 hover:bg-secondary/20 transition-colors ${activeDelivery.id === d.id ? "bg-primary/5" : ""}`}
                onClick={() => { setActiveDelivery(d); setCurrentStep(d.status === "in-progress" ? 1 : 0); }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-mono text-primary">{d.id}</span>
                  <StatusBadge status={d.status} />
                </div>
                <p className="text-sm font-medium">{d.pickup} → {d.dropoff}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{d.time} · {d.goods}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default DriverDashboard;
