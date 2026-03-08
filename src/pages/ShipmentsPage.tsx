import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  Search, Filter, Package, CheckCircle2, Clock,
  MapPin, Camera, FileText, Star, DollarSign, ChevronRight,
  Truck, ArrowRight, TrendingUp, Award, Eye,
  CalendarDays, Route, Weight, Download, Receipt,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");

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

  const totalEarnings = driverDeliveries.filter(d => d.status === "delivered").reduce((sum, d) => sum + parseInt(d.earnings.replace("€", "")), 0);
  const completedCount = driverDeliveries.filter(d => d.status === "delivered").length;
  const avgRating = driverDeliveries.filter(d => d.rating).reduce((sum, d, _, arr) => sum + (d.rating || 0) / arr.length, 0);
  const totalDistance = driverDeliveries.filter(d => d.status === "delivered").reduce((sum, d) => sum + parseInt(d.distance.replace(/[^\d]/g, "")), 0);

  return (
    <AppLayout title="My Deliveries" subtitle="Track and review your deliveries">
      {/* Hero Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Jobs", value: String(driverDeliveries.length), sub: `${completedCount} completed`, color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Earnings", value: `€${totalEarnings}`, sub: "This week", color: "text-accent", bg: "bg-accent/10" },
          { icon: Star, label: "Rating", value: avgRating.toFixed(1), sub: `${completedCount} reviews`, color: "text-warning", bg: "bg-warning/10" },
          { icon: Route, label: "Distance", value: `${totalDistance} km`, sub: "Total driven", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, sub, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center mb-2`}>
              <Icon className={`h-4.5 w-4.5 ${color}`} />
            </div>
            <p className="text-xl font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{sub}</p>
          </div>
        ))}
      </div>

      {/* Earnings Chart */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold font-display">Earnings Trend</h3>
          </div>
          <span className="text-xs text-accent font-medium">+18% vs last week</span>
        </div>
        <div className="flex items-end gap-1 h-16">
          {[45, 72, 85, 65, 110, 130, 85].map((v, i) => {
            const maxV = 130;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group cursor-pointer" title={`€${v}`}>
                <div className="w-full rounded-md bg-secondary relative" style={{ height: "100%" }}>
                  <div className="absolute bottom-0 w-full rounded-md gradient-primary group-hover:opacity-80 transition-opacity"
                    style={{ height: `${(v / maxV) * 100}%` }} />
                </div>
                <span className="text-[8px] text-muted-foreground">{["M","T","W","T","F","S","S"][i]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Delivery Highlight */}
      {driverDeliveries.filter(d => d.status === "in-progress").map(d => (
        <div key={d.id} className="glass rounded-xl p-5 mb-5 border-primary/20 animate-fade-in cursor-pointer active:scale-[0.99] transition-all"
          onClick={() => setSelectedDelivery(d)}>
          <div className="flex items-center gap-2 mb-3">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">Active Delivery</span>
            <span className="ml-auto text-sm font-bold text-primary">{d.earnings}</span>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <div className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center shrink-0 glow-primary">
              <Truck className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold font-display truncate">{d.id} · {d.shipper}</p>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                <MapPin className="h-3 w-3 text-accent shrink-0" />
                <span className="truncate">{d.pickup}</span>
                <ArrowRight className="h-3 w-3 shrink-0" />
                <MapPin className="h-3 w-3 text-primary shrink-0" />
                <span className="truncate">{d.dropoff}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {d.timeline.map((step, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className={`h-1.5 w-full rounded-full transition-all ${step.done ? "bg-primary" : "bg-secondary"}`} />
                <span className="text-[8px] text-muted-foreground hidden sm:block">{step.step}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((d, i) => (
          <div key={d.id}
            className={`glass rounded-xl p-4 cursor-pointer hover:border-primary/20 transition-all animate-fade-in active:scale-[0.99] ${
              d.status === "in-progress" ? "border-primary/30" : ""
            }`}
            style={{ animationDelay: `${i * 60}ms` }}
            onClick={() => setSelectedDelivery(d)}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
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
                    <span className="text-sm font-mono font-bold text-primary">{d.id}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{d.date} · {d.shipper}</p>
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
              <span className="text-xs font-medium truncate">{d.pickup}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="text-xs font-medium truncate">{d.dropoff}</span>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground bg-secondary/30 rounded-lg px-3 py-1.5">
              <span className="flex items-center gap-1"><Weight className="h-3 w-3" />{d.weight}</span>
              <span>·</span>
              <span className="flex items-center gap-1"><Route className="h-3 w-3" />{d.distance}</span>
              {d.podSubmitted && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1 text-primary font-medium"><Camera className="h-3 w-3" />POD ✓</span>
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
                {[
                  { label: "Goods", value: selectedDelivery.goods },
                  { label: "Weight", value: selectedDelivery.weight },
                  { label: "Distance", value: selectedDelivery.distance },
                  { label: "Earnings", value: selectedDelivery.earnings, highlight: true },
                ].map(({ label, value, highlight }) => (
                  <div key={label} className="bg-secondary/50 rounded-lg p-2.5">
                    <p className="text-muted-foreground">{label}</p>
                    <p className={`font-medium mt-0.5 ${highlight ? "text-primary" : ""}`}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Timeline */}
              <div>
                <p className="text-xs font-semibold mb-2">Delivery Timeline</p>
                <div className="space-y-0">
                  {selectedDelivery.timeline.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-3.5 w-3.5 rounded-full border-2 transition-all ${step.done ? "bg-primary border-primary" : "border-border bg-card"}`} />
                        {i < selectedDelivery.timeline.length - 1 && (
                          <div className={`w-0.5 h-6 ${step.done ? "bg-primary/40" : "bg-border/30"}`} />
                        )}
                      </div>
                      <div className="pb-1 flex items-center gap-2">
                        <p className={`text-xs font-medium ${step.done ? "text-foreground" : "text-muted-foreground"}`}>{step.step}</p>
                        <span className="text-[10px] text-muted-foreground">{step.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* POD + Actions */}
              <div className={`flex items-center gap-2 rounded-xl p-3 text-xs ${
                selectedDelivery.podSubmitted ? "bg-primary/10" : "bg-warning/10"
              }`}>
                {selectedDelivery.podSubmitted ? (
                  <>
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="font-medium text-primary">Proof of Delivery submitted ✓</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4 text-warning" />
                    <span className="font-medium text-warning">POD not yet submitted</span>
                  </>
                )}
              </div>

              {selectedDelivery.status === "delivered" && (
                <Button variant="outline" size="sm" className="w-full text-xs border-border/30"
                  onClick={() => toast.success("Receipt downloaded!")}>
                  <Download className="h-3.5 w-3.5 mr-1.5" /> Download Receipt
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

/* ─── Generic Shipments (non-driver) ─── */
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
              <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((s, i) => (
          <div key={s.id}
            className="glass rounded-xl p-5 hover:border-primary/20 transition-all animate-fade-in cursor-pointer active:scale-[0.98]"
            style={{ animationDelay: `${i * 80}ms` }}
            onClick={() => setSelectedShipment(s)}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-primary">{s.id}</span>
              <StatusBadge status={s.status} />
            </div>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              <span className="text-sm font-medium">{s.origin}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <span className="text-sm font-medium">{s.destination}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
              <span>Truck: <span className="text-foreground font-medium">{s.truck}</span></span>
              <span>Weight: <span className="text-foreground font-medium">{s.weight}</span></span>
              <span>ETA: <span className="text-foreground font-medium">{s.eta.split(", ")[1]}</span></span>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!selectedShipment} onOpenChange={() => setSelectedShipment(null)}>
        <DialogContent className="sm:max-w-sm bg-card border-border/40">
          <DialogHeader>
            <DialogTitle className="font-display">{selectedShipment?.id}</DialogTitle>
            <DialogDescription>{selectedShipment?.origin} → {selectedShipment?.destination}</DialogDescription>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-3 mt-2">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-secondary/50 rounded-lg p-2.5"><p className="text-muted-foreground">Truck</p><p className="font-medium mt-0.5">{selectedShipment.truck}</p></div>
                <div className="bg-secondary/50 rounded-lg p-2.5"><p className="text-muted-foreground">Weight</p><p className="font-medium mt-0.5">{selectedShipment.weight}</p></div>
                <div className="bg-secondary/50 rounded-lg p-2.5"><p className="text-muted-foreground">Departure</p><p className="font-medium mt-0.5">{selectedShipment.departure}</p></div>
                <div className="bg-secondary/50 rounded-lg p-2.5"><p className="text-muted-foreground">ETA</p><p className="font-medium mt-0.5">{selectedShipment.eta}</p></div>
              </div>
              <div className="space-y-0">
                {["Picked up", "In Transit", "Arrived", "Delivered"].map((step, i) => {
                  const done = selectedShipment.status === "delivered" || (selectedShipment.status === "in-transit" && i < 2);
                  return (
                    <div key={step} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-3 w-3 rounded-full border-2 ${done ? "bg-primary border-primary" : "border-border bg-card"}`} />
                        {i < 3 && <div className={`w-0.5 h-5 ${done ? "bg-primary/40" : "bg-border/30"}`} />}
                      </div>
                      <p className={`text-xs ${done ? "font-medium" : "text-muted-foreground"}`}>{step}</p>
                    </div>
                  );
                })}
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
