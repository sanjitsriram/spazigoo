import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Package, TrendingUp, Clock, Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const stats = [
  { title: "Active Shipments", value: "12", change: "+3", icon: Package },
  { title: "Total Spent", value: "€8.4K", change: "+22%", icon: TrendingUp },
  { title: "Avg. Delivery", value: "1.8 days", change: "-12%", icon: Clock },
  { title: "Available Slots", value: "24", change: "+8", icon: Search },
];

const availableSlots = [
  { id: "D-001", carrier: "TransEurope GmbH", route: "Amsterdam → Berlin", capacity: "12 pallets", departure: "2026-03-09 08:00", price: "€480" },
  { id: "D-003", carrier: "IberiaFreight SA", route: "Madrid → Lisbon", capacity: "6 pallets", departure: "2026-03-10 06:00", price: "€320" },
  { id: "D-005", carrier: "CentralLogistics", route: "Vienna → Prague", capacity: "18 pallets", departure: "2026-03-11 07:00", price: "€520" },
  { id: "D-006", carrier: "NordFreight AS", route: "Hamburg → Copenhagen", capacity: "1200 kg", departure: "2026-03-11 09:30", price: "€710" },
];

const myShipments = [
  { id: "S-2001", route: "Amsterdam → Berlin", carrier: "TransEurope GmbH", status: "in-transit", eta: "Mar 9, 14:00" },
  { id: "S-2002", route: "Paris → London", carrier: "ChannelExpress", status: "delivered", eta: "Delivered Mar 7" },
  { id: "S-2003", route: "Rome → Milan", carrier: "ItaLogistics", status: "pending", eta: "Mar 10, 10:00" },
];

const BusinessDashboard = () => {
  const [search, setSearch] = useState("");

  const filteredSlots = availableSlots.filter(
    (s) => s.route.toLowerCase().includes(search.toLowerCase()) || s.carrier.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout title="Business Dashboard" subtitle="Find capacity & track shipments">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <KpiCard key={i} title={s.title} value={s.value} change={s.change} icon={<s.icon className="h-5 w-5" />} />
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Available Space Marketplace */}
        <div className="lg:col-span-3 glass rounded-xl overflow-hidden animate-fade-in">
          <div className="px-5 py-3 border-b border-border/30 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Available Space</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search routes..."
                className="pl-8 h-8 text-xs w-40 bg-secondary/50 border-border/30"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="divide-y divide-border/10">
            {filteredSlots.map((s) => (
              <div key={s.id} className="px-5 py-3 hover:bg-secondary/20 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span className="text-sm font-medium">{s.route}</span>
                  </div>
                  <span className="text-sm font-bold">{s.price}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{s.carrier} · {s.capacity} · {s.departure}</span>
                  <Button size="sm" className="gradient-primary text-primary-foreground text-xs h-7" onClick={() => toast.success(`Booked ${s.id}!`, { description: `${s.route} — ${s.price}` })}>
                    Book Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* My Shipments */}
        <div className="lg:col-span-2 glass rounded-xl overflow-hidden animate-fade-in">
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-sm font-semibold">My Shipments</h3>
          </div>
          <div className="divide-y divide-border/10">
            {myShipments.map((s) => (
              <div key={s.id} className="px-5 py-3.5 hover:bg-secondary/20 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-mono text-primary">{s.id}</span>
                  <StatusBadge status={s.status} />
                </div>
                <p className="text-sm">{s.route}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.carrier} · {s.eta}</p>
                <Button size="sm" variant="ghost" className="text-xs h-7 text-primary mt-1 p-0" onClick={() => toast.info(`Tracking ${s.id}`)}>
                  Track →
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default BusinessDashboard;
