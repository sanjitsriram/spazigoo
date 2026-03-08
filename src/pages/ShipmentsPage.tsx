import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  Search, Filter, Eye, Package, CheckCircle2, Clock,
  MapPin, Camera, FileText, Star, DollarSign, ChevronRight,
  Calendar, Truck, ArrowRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Driver deliveries with more detail
const driverDeliveries = [
  {
    id: "DEL-001", pickup: "Amsterdam Hub", dropoff: "Berlin Depot",
    goods: "12 pallets electronics", weight: "2,400 kg",
    date: "Today", time: "08:00 — 14:30", status: "in-progress",
    shipper: "FastGoods Ltd", earnings: "€85", rating: null,
    podSubmitted: false, distance: "660 km",
    timeline: [
      { step: "Assigned", time: "07:30", done: true },
      { step: "Picked up", time: "08:15", done: true },
      { step: "In Transit", time: "08:20", done: true },
      { step: "Arrived", time: "—", done: false },
      { step: "Delivered", time: "—", done: false },
    ],
  },
  {
    id: "DEL-002", pickup: "Berlin Depot", dropoff: "Prague Warehouse",
    goods: "8 pallets textiles", weight: "1,800 kg",
    date: "Today", time: "15:30 — 21:00", status: "upcoming",
    shipper: "EcoShip GmbH", earnings: "€72", rating: null,
    podSubmitted: false, distance: "350 km",
    timeline: [
      { step: "Assigned", time: "06:00", done: true },
      { step: "Picked up", time: "—", done: false },
      { step: "In Transit", time: "—", done: false },
      { step: "Arrived", time: "—", done: false },
      { step: "Delivered", time: "—", done: false },
    ],
  },
  {
    id: "DEL-098", pickup: "Munich Center", dropoff: "Zurich Depot",
    goods: "4 pallets machinery", weight: "3,800 kg",
    date: "Yesterday", time: "06:00 — 12:00", status: "delivered",
    shipper: "HeavyHaul AG", earnings: "€110", rating: 5,
    podSubmitted: true, distance: "310 km",
    timeline: [
      { step: "Assigned", time: "05:30", done: true },
      { step: "Picked up", time: "06:10", done: true },
      { step: "In Transit", time: "06:15", done: true },
      { step: "Arrived", time: "11:40", done: true },
      { step: "Delivered", time: "11:55", done: true },
    ],
  },
  {
    id: "DEL-097", pickup: "Hamburg Port", dropoff: "Amsterdam Hub",
    goods: "20 pallets imports", weight: "5,200 kg",
    date: "Yesterday", time: "14:00 — 22:00", status: "delivered",
    shipper: "SeaLink BV", earnings: "€130", rating: 4,
    podSubmitted: true, distance: "480 km",
    timeline: [
      { step: "Assigned", time: "13:00", done: true },
      { step: "Picked up", time: "14:20", done: true },
      { step: "In Transit", time: "14:30", done: true },
      { step: "Arrived", time: "21:15", done: true },
      { step: "Delivered", time: "21:40", done: true },
    ],
  },
  {
    id: "DEL-095", pickup: "Paris CDG", dropoff: "Brussels Hub",
    goods: "10 pallets pharma", weight: "1,600 kg",
    date: "Mar 6", time: "07:00 — 11:30", status: "delivered",
    shipper: "MedSupply SA", earnings: "€65", rating: 5,
    podSubmitted: true, distance: "310 km",
    timeline: [
      { step: "Assigned", time: "06:30", done: true },
      { step: "Picked up", time: "07:10", done: true },
      { step: "In Transit", time: "07:15", done: true },
      { step: "Arrived", time: "11:00", done: true },
      { step: "Delivered", time: "11:20", done: true },
    ],
  },
];

const DriverShipmentsPage = () => {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedDelivery, setSelectedDelivery] = useState<typeof driverDeliveries[0] | null>(null);

  const filtered = useMemo(() => {
    return driverDeliveries.filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = !search ||
        d.id.toLowerCase().includes(q) ||
        d.pickup.toLowerCase().includes(q) ||
        d.dropoff.toLowerCase().includes(q) ||
        d.shipper.toLowerCase().includes(q);
      const matchesTab = tab === "all" ||
        (tab === "active" && (d.status === "in-progress" || d.status === "upcoming")) ||
        (tab === "completed" && d.status === "delivered");
      return matchesSearch && matchesTab;
    });
  }, [search, tab]);

  const totalEarnings = driverDeliveries
    .filter(d => d.status === "delivered")
    .reduce((sum, d) => sum + parseInt(d.earnings.replace("€", "")), 0);

  const completedCount = driverDeliveries.filter(d => d.status === "delivered").length;
  const avgRating = driverDeliveries
    .filter(d => d.rating)
    .reduce((sum, d, _, arr) => sum + (d.rating || 0) / arr.length, 0);

  return (
    <AppLayout title="My Deliveries" subtitle="Track and review your deliveries">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="glass rounded-xl p-4 text-center animate-fade-in">
          <Package className="h-5 w-5 text-primary mx-auto mb-1" />
          <p className="text-lg font-bold">{driverDeliveries.length}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </div>
        <div className="glass rounded-xl p-4 text-center animate-fade-in" style={{ animationDelay: "60ms" }}>
          <CheckCircle2 className="h-5 w-5 text-accent mx-auto mb-1" />
          <p className="text-lg font-bold">{completedCount}</p>
          <p className="text-[10px] text-muted-foreground">Completed</p>
        </div>
        <div className="glass rounded-xl p-4 text-center animate-fade-in" style={{ animationDelay: "120ms" }}>
          <DollarSign className="h-5 w-5 text-warning mx-auto mb-1" />
          <p className="text-lg font-bold">€{totalEarnings}</p>
          <p className="text-[10px] text-muted-foreground">Earnings</p>
        </div>
        <div className="glass rounded-xl p-4 text-center animate-fade-in" style={{ animationDelay: "180ms" }}>
          <Star className="h-5 w-5 text-warning mx-auto mb-1" />
          <p className="text-lg font-bold">{avgRating.toFixed(1)}</p>
          <p className="text-[10px] text-muted-foreground">Avg Rating</p>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
        <Tabs value={tab} onValueChange={setTab} className="w-full sm:w-auto">
          <TabsList className="bg-secondary/50">
            <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
            <TabsTrigger value="active" className="text-xs">Active</TabsTrigger>
            <TabsTrigger value="completed" className="text-xs">Completed</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search deliveries..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No deliveries found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setTab("all"); }}>Clear filters</Button>
        </div>
      )}

      {/* Delivery Cards */}
      <div className="space-y-3">
        {filtered.map((d, i) => (
          <div
            key={d.id}
            className={`glass rounded-xl p-4 sm:p-5 cursor-pointer hover:border-primary/20 transition-all animate-fade-in active:scale-[0.99] ${
              d.status === "in-progress" ? "border-primary/30" : ""
            }`}
            style={{ animationDelay: `${i * 60}ms` }}
            onClick={() => setSelectedDelivery(d)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                  d.status === "delivered" ? "bg-primary/10 text-primary" :
                  d.status === "in-progress" ? "gradient-primary text-primary-foreground" :
                  "bg-secondary text-muted-foreground"
                }`}>
                  {d.status === "delivered" ? <CheckCircle2 className="h-5 w-5" /> :
                   d.status === "in-progress" ? <Truck className="h-5 w-5" /> :
                   <Clock className="h-5 w-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono font-semibold text-primary">{d.id}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{d.date} · {d.time}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">{d.earnings}</p>
                {d.rating && (
                  <div className="flex items-center gap-0.5 justify-end mt-0.5">
                    {Array.from({ length: d.rating }).map((_, j) => (
                      <Star key={j} className="h-3 w-3 fill-warning text-warning" />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
              <span className="text-sm">{d.pickup}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="text-sm">{d.dropoff}</span>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>{d.goods}</span>
              <span>·</span>
              <span>{d.weight}</span>
              <span>·</span>
              <span>{d.distance}</span>
              {d.podSubmitted && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-0.5 text-primary">
                    <Camera className="h-3 w-3" /> POD
                  </span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedDelivery} onOpenChange={() => setSelectedDelivery(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border/40">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              {selectedDelivery?.id}
              {selectedDelivery && <StatusBadge status={selectedDelivery.status} />}
            </DialogTitle>
            <DialogDescription>{selectedDelivery?.shipper}</DialogDescription>
          </DialogHeader>
          {selectedDelivery && (
            <div className="space-y-4 mt-2">
              {/* Route */}
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className="h-3 w-3 rounded-full bg-accent border-2 border-accent" />
                  <div className="w-0.5 h-8 bg-border/40" />
                  <div className="h-3 w-3 rounded-full bg-primary border-2 border-primary" />
                </div>
                <div className="flex-1 space-y-5">
                  <div>
                    <p className="text-sm font-medium">{selectedDelivery.pickup}</p>
                    <p className="text-xs text-muted-foreground">Pickup</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{selectedDelivery.dropoff}</p>
                    <p className="text-xs text-muted-foreground">Drop-off</p>
                  </div>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-secondary/50 rounded-lg p-2.5">
                  <p className="text-muted-foreground">Goods</p>
                  <p className="font-medium mt-0.5">{selectedDelivery.goods}</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-2.5">
                  <p className="text-muted-foreground">Weight</p>
                  <p className="font-medium mt-0.5">{selectedDelivery.weight}</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-2.5">
                  <p className="text-muted-foreground">Distance</p>
                  <p className="font-medium mt-0.5">{selectedDelivery.distance}</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-2.5">
                  <p className="text-muted-foreground">Earnings</p>
                  <p className="font-medium mt-0.5 text-primary">{selectedDelivery.earnings}</p>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <p className="text-xs font-semibold mb-2">Delivery Timeline</p>
                <div className="space-y-0">
                  {selectedDelivery.timeline.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-3 w-3 rounded-full border-2 ${step.done ? "bg-primary border-primary" : "border-border bg-card"}`} />
                        {i < selectedDelivery.timeline.length - 1 && (
                          <div className={`w-0.5 h-6 ${step.done ? "bg-primary/40" : "bg-border/30"}`} />
                        )}
                      </div>
                      <div className="pb-1">
                        <p className={`text-xs font-medium ${step.done ? "text-foreground" : "text-muted-foreground"}`}>{step.step}</p>
                        <p className="text-[10px] text-muted-foreground">{step.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* POD status */}
              <div className={`flex items-center gap-2 rounded-lg p-3 text-xs ${
                selectedDelivery.podSubmitted ? "bg-primary/10" : "bg-warning/10"
              }`}>
                {selectedDelivery.podSubmitted ? (
                  <>
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="font-medium text-primary">Proof of Delivery submitted</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4 text-warning" />
                    <span className="font-medium text-warning">POD not yet submitted</span>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

// Original generic shipments page for other roles
const GenericShipmentsPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedShipment, setSelectedShipment] = useState<any>(null);

  const shipments = [
    { id: "#SHP-4521", origin: "Amsterdam", destination: "Berlin", truck: "T-045", weight: "2,400 kg", departure: "Mar 8, 08:00", eta: "Mar 8, 18:30", status: "in-transit" },
    { id: "#SHP-4520", origin: "Paris", destination: "London", truck: "T-089", weight: "1,800 kg", departure: "Mar 7, 14:00", eta: "Mar 7, 22:00", status: "delivered" },
    { id: "#SHP-4519", origin: "Madrid", destination: "Lisbon", truck: "T-112", weight: "3,200 kg", departure: "Mar 9, 06:00", eta: "Mar 9, 14:00", status: "pending" },
    { id: "#SHP-4518", origin: "Rome", destination: "Milan", truck: "T-023", weight: "950 kg", departure: "Mar 8, 10:00", eta: "Mar 8, 16:00", status: "in-transit" },
    { id: "#SHP-4517", origin: "Vienna", destination: "Prague", truck: "T-067", weight: "1,500 kg", departure: "Mar 7, 07:00", eta: "Mar 7, 12:00", status: "delivered" },
  ];

  const filtered = useMemo(() => {
    return shipments.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || s.id.toLowerCase().includes(q) || s.origin.toLowerCase().includes(q) || s.destination.toLowerCase().includes(q) || s.truck.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const handleTrack = (s: any) => {
    if (s.status === "delivered") {
      toast.info(`${s.id} was delivered`, { description: `${s.origin} → ${s.destination}` });
    } else if (s.status === "pending") {
      toast.info(`${s.id} is pending pickup`, { description: `Scheduled: ${s.departure}` });
    } else {
      setSelectedShipment(s);
    }
  };

  return (
    <AppLayout title="Shipments" subtitle="Track and manage shipments">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search shipments..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {statusFilter ? statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1).replace("-", " ") : "Filter"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("in-transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("delivered")}>Delivered</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("pending")}>Pending</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length > 0 && (
        <div className="hidden md:block glass rounded-xl overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/30">
                  {["Shipment ID", "Origin", "Destination", "Truck", "Weight", "Departure", "ETA", "Status", ""].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border/20 hover:bg-secondary/20 transition-colors cursor-pointer" onClick={() => handleTrack(s)}>
                    <td className="px-5 py-3.5 text-sm font-mono text-primary">{s.id}</td>
                    <td className="px-5 py-3.5 text-sm">{s.origin}</td>
                    <td className="px-5 py-3.5 text-sm">{s.destination}</td>
                    <td className="px-5 py-3.5 text-sm">{s.truck}</td>
                    <td className="px-5 py-3.5 text-sm">{s.weight}</td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.departure}</td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.eta}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                    <td className="px-5 py-3.5">
                      <Button size="sm" variant="ghost" className="text-primary text-xs h-7" onClick={(e) => { e.stopPropagation(); handleTrack(s); }}>
                        <Eye className="h-3 w-3 mr-1" /> Track
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="md:hidden space-y-3">
        {filtered.map((s, i) => (
          <div key={s.id} className="glass rounded-xl p-4 animate-fade-in cursor-pointer active:scale-[0.98] transition-transform" style={{ animationDelay: `${i * 60}ms` }} onClick={() => handleTrack(s)}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-sm text-primary font-semibold">{s.id}</span>
              <StatusBadge status={s.status} />
            </div>
            <p className="text-sm font-medium mb-2">{s.origin} → {s.destination}</p>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
              <span>Truck: <span className="text-foreground font-medium">{s.truck}</span></span>
              <span>Weight: <span className="text-foreground font-medium">{s.weight}</span></span>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!selectedShipment} onOpenChange={() => setSelectedShipment(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border/40">
          <DialogHeader>
            <DialogTitle className="font-display">Tracking {selectedShipment?.id}</DialogTitle>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-4 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={selectedShipment.status} />
              </div>
              <div className="space-y-0">
                {[
                  { label: "Picked up", location: selectedShipment.origin, done: true },
                  { label: "In Transit", location: `${selectedShipment.origin} → ${selectedShipment.destination}`, done: selectedShipment.status === "in-transit" },
                  { label: "Delivered", location: selectedShipment.destination, done: selectedShipment.status === "delivered" },
                ].map((step: any, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`h-3 w-3 rounded-full border-2 ${step.done ? "bg-primary border-primary" : "border-border bg-card"}`} />
                      {i < 2 && <div className={`w-0.5 h-8 ${step.done ? "bg-primary" : "bg-border"}`} />}
                    </div>
                    <div className="pb-3">
                      <p className={`text-sm font-medium ${step.done ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                      <p className="text-xs text-muted-foreground">{step.location}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

const ShipmentsPage = () => {
  const { role } = useAuth();
  if (role === "driver") return <DriverShipmentsPage />;
  return <GenericShipmentsPage />;
};

export default ShipmentsPage;
