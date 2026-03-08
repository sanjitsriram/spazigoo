import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { DeliveryMap } from "@/components/DeliveryMap";
import {
  Truck, Users, Send, DollarSign, Plus, MapPin, TrendingUp,
  Package, ArrowRight, CheckCircle2, Clock, Fuel, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PublishSpaceModal } from "@/components/PublishSpaceModal";
import { toast } from "sonner";

const fleet = [
  { id: "T-045", type: "Semi-Trailer", driver: "Hans Weber", route: "Amsterdam → Berlin", capacity: 82, status: "active", fuel: 72, coords: { pickup: [52.3676, 4.9041] as [number, number], dropoff: [52.52, 13.405] as [number, number], current: [52.30, 9.44] as [number, number] } },
  { id: "T-089", type: "Refrigerated", driver: "Pierre Dupont", route: "Paris → London", capacity: 65, status: "active", fuel: 58, coords: { pickup: [48.8566, 2.3522] as [number, number], dropoff: [51.5074, -0.1278] as [number, number], current: [50.85, 1.76] as [number, number] } },
  { id: "T-112", type: "Flatbed", driver: "Carlos Silva", route: "Madrid → Lisbon", capacity: 40, status: "active", fuel: 91, coords: { pickup: [40.4168, -3.7038] as [number, number], dropoff: [38.7223, -9.1393] as [number, number], current: [39.47, -6.37] as [number, number] } },
  { id: "T-023", type: "Box Truck", driver: "—", route: "—", capacity: 0, status: "idle", fuel: 45, coords: { pickup: [52.3676, 4.9041] as [number, number], dropoff: [52.3676, 4.9041] as [number, number], current: [52.3676, 4.9041] as [number, number] } },
  { id: "T-067", type: "Semi-Trailer", driver: "Jan Kowalski", route: "Vienna → Prague", capacity: 55, status: "active", fuel: 67, coords: { pickup: [48.2082, 16.3738] as [number, number], dropoff: [50.0755, 14.4378] as [number, number], current: [49.20, 15.63] as [number, number] } },
];

const bookings = [
  { id: "B-101", shipper: "FastGoods Ltd", route: "Amsterdam → Berlin", units: "12 pallets", price: "€480", status: "confirmed", time: "2h ago" },
  { id: "B-102", shipper: "EcoShip GmbH", route: "Paris → London", units: "800 kg", price: "€650", status: "pending", time: "30m ago" },
  { id: "B-103", shipper: "MedSupply SA", route: "Madrid → Lisbon", units: "6 pallets", price: "€320", status: "confirmed", time: "4h ago" },
  { id: "B-104", shipper: "NordFreight AS", route: "Hamburg → Copenhagen", units: "1200 kg", price: "€710", status: "pending", time: "15m ago" },
];

const activeFleet = fleet.filter(f => f.status === "active");
const pendingBookings = bookings.filter(b => b.status === "pending");

const TransportDashboard = () => {
  const trackedTruck = fleet[0];

  return (
    <AppLayout title="Dashboard" subtitle="Fleet & capacity overview">

      {/* Hero: Live Fleet Map */}
      <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in">
        <div className="relative">
          <DeliveryMap
            pickup={trackedTruck.coords.pickup}
            dropoff={trackedTruck.coords.dropoff}
            current={trackedTruck.coords.current}
            className="h-[200px] md:h-[240px]"
          />
          <div className="absolute top-3 left-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <Truck className="h-3.5 w-3.5 text-primary" />
            {activeFleet.length} trucks active
          </div>
          <div className="absolute top-3 right-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <TrendingUp className="h-3.5 w-3.5 text-accent" />
            €42K/mo
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Live Fleet Tracking</p>
              <p className="text-xs text-muted-foreground">{fleet.length} trucks · {activeFleet.length} on route</p>
            </div>
            <PublishSpaceModal />
          </div>
        </div>
      </div>

      {/* Bento Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-5">
        {[
          { icon: Truck, label: "Active Trucks", value: "24", sub: "+2", color: "text-primary", bg: "bg-primary/10" },
          { icon: Users, label: "Drivers", value: "31", sub: "+3", color: "text-accent", bg: "bg-accent/10" },
          { icon: Send, label: "Open Slots", value: "8", sub: "+5", color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: "€42K", sub: "+18%", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, sub, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center justify-center text-center animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <p className={`text-[9px] font-medium ${color}`}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Pending Bookings Alert */}
      {pendingBookings.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in border-warning/20">
          <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-warning animate-pulse" />
              <h3 className="text-sm font-semibold">{pendingBookings.length} Pending Bookings</h3>
            </div>
            <span className="text-[10px] text-muted-foreground">Requires action</span>
          </div>
          <div className="divide-y divide-border/10">
            {pendingBookings.map((b) => (
              <div key={b.id} className="px-4 py-3 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                  <Package className="h-4 w-4 text-warning" />
                </div>
              <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono text-primary">{b.id}</span>
                    <span className="text-[10px] text-muted-foreground">{b.time}</span>
                  </div>
                  <p className="text-xs truncate">{b.shipper} · {b.route}</p>
                  <p className="text-[10px] text-muted-foreground">{b.units}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className="text-sm font-bold">{b.price}</span>
                  <div className="flex gap-1">
                    <Button size="sm" className="gradient-primary text-primary-foreground text-[10px] h-6 px-2" onClick={() => toast.success(`Booking ${b.id} accepted`)}>
                      Accept
                    </Button>
                    <Button size="sm" variant="outline" className="text-[10px] h-6 px-2 border-border/30" onClick={() => toast.info(`Booking ${b.id} declined`)}>
                      Decline
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fleet Cards */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">My Fleet</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{fleet.length} trucks</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {fleet.map((t, i) => (
            <div key={t.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 40}ms` }} onClick={() => toast.info(`${t.id} — ${t.type}`, { description: `${t.driver} · ${t.route}` })}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${t.status === "active" ? "gradient-primary" : "bg-secondary"}`}>
                    <Truck className={`h-4 w-4 ${t.status === "active" ? "text-primary-foreground" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{t.id}</p>
                    <p className="text-[10px] text-muted-foreground">{t.type}</p>
                  </div>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Driver</span>
                  <span className="font-medium">{t.driver}</span>
                </div>
                {t.route !== "—" && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Route</span>
                    <span className="font-medium">{t.route}</span>
                  </div>
                )}
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-muted-foreground flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</span>
                    <span className="font-medium">{t.fuel}%</span>
                  </div>
                  <Progress value={t.fuel} className="h-1.5" />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-muted-foreground">Capacity</span>
                    <span className="font-medium">{t.capacity}%</span>
                  </div>
                  <Progress value={t.capacity} className="h-1.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Confirmed Bookings */}
      <div className="glass rounded-2xl overflow-hidden animate-fade-in">
        <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Confirmed Bookings</h3>
          <span className="text-[10px] bg-accent/10 text-accent px-2 py-0.5 rounded-full font-medium">
            {bookings.filter(b => b.status === "confirmed").length} confirmed
          </span>
        </div>
        <div className="divide-y divide-border/10">
          {bookings.filter(b => b.status === "confirmed").map((b) => (
            <div key={b.id} className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/20 transition-colors">
              <div className="h-8 w-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-4 w-4 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium">{b.shipper} · {b.route}</p>
                <p className="text-[10px] text-muted-foreground">{b.units} · {b.time}</p>
              </div>
              <span className="text-sm font-bold shrink-0">{b.price}</span>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default TransportDashboard;
