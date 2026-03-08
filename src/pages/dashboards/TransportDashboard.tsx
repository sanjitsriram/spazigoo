import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Truck, Users, Send, DollarSign, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublishSpaceModal } from "@/components/PublishSpaceModal";
import { toast } from "sonner";

const stats = [
  { title: "Active Trucks", value: "24", change: "+2", icon: Truck },
  { title: "Drivers", value: "31", change: "+3", icon: Users },
  { title: "Open Slots", value: "8", change: "+5", icon: Send },
  { title: "Monthly Revenue", value: "€42K", change: "+18%", icon: DollarSign },
];

const fleet = [
  { id: "T-045", type: "Semi-Trailer", driver: "Hans Weber", route: "Amsterdam → Berlin", capacity: "82%", status: "active" },
  { id: "T-089", type: "Refrigerated", driver: "Pierre Dupont", route: "Paris → London", capacity: "65%", status: "active" },
  { id: "T-112", type: "Flatbed", driver: "Carlos Silva", route: "Madrid → Lisbon", capacity: "40%", status: "active" },
  { id: "T-023", type: "Box Truck", driver: "—", route: "—", capacity: "0%", status: "idle" },
  { id: "T-067", type: "Semi-Trailer", driver: "Jan Kowalski", route: "Vienna → Prague", capacity: "55%", status: "active" },
];

const bookings = [
  { id: "B-101", shipper: "FastGoods Ltd", route: "Amsterdam → Berlin", units: "12 pallets", price: "€480", status: "confirmed" },
  { id: "B-102", shipper: "EcoShip GmbH", route: "Paris → London", units: "800 kg", price: "€650", status: "pending" },
  { id: "B-103", shipper: "MedSupply SA", route: "Madrid → Lisbon", units: "6 pallets", price: "€320", status: "confirmed" },
];

const TransportDashboard = () => {
  return (
    <AppLayout title="Transport Dashboard" subtitle="Manage your fleet & capacity">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <KpiCard key={i} title={s.title} value={s.value} change={s.change} icon={<s.icon className="h-5 w-5" />} />
        ))}
      </div>

      {/* Publish CTA */}
      <div className="glass rounded-xl p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h3 className="text-sm font-semibold">Have empty space?</h3>
          <p className="text-xs text-muted-foreground">Publish available capacity and earn from unused truck space</p>
        </div>
        <PublishSpaceModal />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Fleet */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in">
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-sm font-semibold">My Fleet</h3>
          </div>
          <div className="divide-y divide-border/10">
            {fleet.map((t) => (
              <div key={t.id} className="px-5 py-3 flex items-center justify-between hover:bg-secondary/20 transition-colors">
                <div>
                  <p className="text-sm font-medium">{t.id} — {t.type}</p>
                  <p className="text-xs text-muted-foreground">{t.driver} · {t.route}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold">{t.capacity}</p>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Incoming Bookings */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in">
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-sm font-semibold">Incoming Bookings</h3>
          </div>
          <div className="divide-y divide-border/10">
            {bookings.map((b) => (
              <div key={b.id} className="px-5 py-3 hover:bg-secondary/20 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-mono text-primary">{b.id}</span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-sm">{b.route}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-muted-foreground">{b.shipper} · {b.units}</span>
                  <span className="text-sm font-semibold">{b.price}</span>
                </div>
                {b.status === "pending" && (
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" className="flex-1 gradient-primary text-primary-foreground text-xs h-7" onClick={() => toast.success(`Booking ${b.id} accepted`)}>
                      Accept
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 text-xs h-7 border-destructive/30 text-destructive" onClick={() => toast.info(`Booking ${b.id} declined`)}>
                      Decline
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default TransportDashboard;
