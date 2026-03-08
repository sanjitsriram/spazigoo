import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Package, TrendingUp, Clock, Search, MapPin, ArrowRight,
  DollarSign, CheckCircle2, Truck, Star, Eye, Filter,
  ShoppingCart, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const availableSlots = [
  { id: "D-001", carrier: "TransEurope GmbH", route: "Amsterdam → Berlin", origin: "Amsterdam", dest: "Berlin", capacity: "12 pallets", departure: "Mar 9, 08:00", price: "€480", rating: 4.8, truckType: "Semi-Trailer" },
  { id: "D-003", carrier: "IberiaFreight SA", route: "Madrid → Lisbon", origin: "Madrid", dest: "Lisbon", capacity: "6 pallets", departure: "Mar 10, 06:00", price: "€320", rating: 4.5, truckType: "Flatbed" },
  { id: "D-005", carrier: "CentralLogistics", route: "Vienna → Prague", origin: "Vienna", dest: "Prague", capacity: "18 pallets", departure: "Mar 11, 07:00", price: "€520", rating: 4.7, truckType: "Curtain-Side" },
  { id: "D-006", carrier: "NordFreight AS", route: "Hamburg → Copenhagen", origin: "Hamburg", dest: "Copenhagen", capacity: "1200 kg", departure: "Mar 11, 09:30", price: "€710", rating: 4.9, truckType: "Refrigerated" },
];

const myShipments = [
  { id: "S-2001", route: "Amsterdam → Berlin", carrier: "TransEurope GmbH", status: "in-transit", eta: "Mar 9, 14:00", progress: 65 },
  { id: "S-2002", route: "Paris → London", carrier: "ChannelExpress", status: "delivered", eta: "Delivered Mar 7", progress: 100 },
  { id: "S-2003", route: "Rome → Milan", carrier: "ItaLogistics", status: "pending", eta: "Mar 10, 10:00", progress: 0 },
];

const BusinessDashboard = () => {
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState<string | null>(null);

  const filteredSlots = useMemo(() => {
    return availableSlots.filter((s) => {
      const matchesSearch = !search ||
        s.route.toLowerCase().includes(search.toLowerCase()) ||
        s.carrier.toLowerCase().includes(search.toLowerCase());
      const matchesPrice = !priceFilter ||
        (priceFilter === "low" && parseInt(s.price.replace("€", "")) < 400) ||
        (priceFilter === "mid" && parseInt(s.price.replace("€", "")) >= 400 && parseInt(s.price.replace("€", "")) < 600) ||
        (priceFilter === "high" && parseInt(s.price.replace("€", "")) >= 600);
      return matchesSearch && matchesPrice;
    });
  }, [search, priceFilter]);

  const activeShipments = myShipments.filter(s => s.status !== "delivered").length;
  const totalSpent = 8400;

  return (
    <AppLayout title="Dashboard" subtitle="Find capacity & track shipments">

      {/* Bento Stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Active", value: String(activeShipments), sub: "shipments", color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Spent", value: "€8.4K", sub: "+22%", color: "text-accent", bg: "bg-accent/10" },
          { icon: Clock, label: "Avg Delivery", value: "1.8d", sub: "-12%", color: "text-warning", bg: "bg-warning/10" },
          { icon: ShoppingCart, label: "Available", value: String(availableSlots.length), sub: "slots", color: "text-primary", bg: "bg-primary/10" },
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

      {/* Active Shipments Tracker */}
      {myShipments.some(s => s.status === "in-transit") && (
        <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in border-primary/20">
          <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <h3 className="text-sm font-semibold">Live Tracking</h3>
            </div>
          </div>
          <div className="divide-y divide-border/10">
            {myShipments.filter(s => s.status === "in-transit").map((s) => (
              <div key={s.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-primary font-semibold">{s.id}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <span className="text-xs text-muted-foreground">ETA: {s.eta}</span>
                </div>
                <p className="text-sm font-medium mb-2">{s.route}</p>
                <div className="flex items-center gap-2 mb-1">
                  <Progress value={s.progress} className="h-1.5 flex-1" />
                  <span className="text-[10px] font-medium text-primary">{s.progress}%</span>
                </div>
                <p className="text-[10px] text-muted-foreground">{s.carrier}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Marketplace Search */}
      <div className="mb-3 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search routes or carriers..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {priceFilter ? `€${priceFilter}` : "Price"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setPriceFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceFilter("low")}>Under €400</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceFilter("mid")}>€400 – €600</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceFilter("high")}>Over €600</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Available Space Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {filteredSlots.map((s, i) => (
          <div key={s.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-primary">{s.id}</span>
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-warning text-warning" />
                <span className="text-[10px] font-medium">{s.rating}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <div className="w-px h-4 bg-border/40" />
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold">{s.origin}</p>
                <p className="text-xs font-semibold mt-1.5">{s.dest}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">{s.price}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground mb-3">
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{s.capacity}</p>
                <p>Capacity</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{s.truckType}</p>
                <p>Type</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{s.departure.split(", ")[1]}</p>
                <p>{s.departure.split(", ")[0]}</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">{s.carrier}</span>
              <Button size="sm" className="gradient-primary text-primary-foreground text-[10px] h-7 px-3" onClick={(e) => { e.stopPropagation(); toast.success(`Booked ${s.id}!`, { description: `${s.route} — ${s.price}` }); }}>
                Book Now
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* All Shipments */}
      <div className="glass rounded-2xl overflow-hidden animate-fade-in">
        <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
          <h3 className="text-sm font-semibold">My Shipments</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            {myShipments.length} total
          </span>
        </div>
        <div className="divide-y divide-border/10">
          {myShipments.map((s) => (
            <div key={s.id} className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/20 transition-colors cursor-pointer" onClick={() => toast.info(`Tracking ${s.id}`, { description: s.route })}>
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                s.status === "delivered" ? "bg-accent/10" : s.status === "in-transit" ? "gradient-primary" : "bg-secondary"
              }`}>
                {s.status === "delivered" ? <CheckCircle2 className="h-4 w-4 text-accent" /> :
                 s.status === "in-transit" ? <Truck className="h-4 w-4 text-primary-foreground" /> :
                 <Clock className="h-4 w-4 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-mono text-primary">{s.id}</span>
                  <StatusBadge status={s.status} />
                </div>
                <p className="text-xs truncate">{s.route}</p>
                <p className="text-[10px] text-muted-foreground">{s.carrier} · {s.eta}</p>
              </div>
              <Eye className="h-4 w-4 text-muted-foreground shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default BusinessDashboard;
