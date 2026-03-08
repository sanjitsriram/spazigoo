import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  Search, Filter, Package, CheckCircle2, Clock,
  MapPin, Camera, FileText, Star, DollarSign, ChevronRight,
  Truck, ArrowRight, TrendingUp, Award, Eye,
  CalendarDays, Route, Weight, Download, Receipt,
  Building2, AlertTriangle, ShieldCheck, Users, BarChart3, Ban,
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
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/* ─── Admin Shipments Data ─── */
const adminShipments = [
  { id: "#SHP-4521", origin: "Amsterdam", destination: "Berlin", truck: "T-045", company: "TransEurope GmbH", shipper: "FastGoods Ltd", weight: "2,400 kg", departure: "Mar 8, 08:00", eta: "Mar 8, 18:30", status: "in-transit", value: "€4,800", sla: "on-track", dispute: false, podSubmitted: false },
  { id: "#SHP-4520", origin: "Paris", destination: "London", truck: "T-089", company: "NordFreight AS", shipper: "ShipFast BV", weight: "1,800 kg", departure: "Mar 7, 14:00", eta: "Mar 7, 22:00", status: "delivered", value: "€3,200", sla: "met", dispute: false, podSubmitted: true },
  { id: "#SHP-4519", origin: "Madrid", destination: "Lisbon", truck: "T-112", company: "TransEurope GmbH", shipper: "MedSupply SA", weight: "3,200 kg", departure: "Mar 9, 06:00", eta: "Mar 9, 14:00", status: "pending", value: "€5,100", sla: "pending", dispute: false, podSubmitted: false },
  { id: "#SHP-4518", origin: "Rome", destination: "Milan", truck: "T-023", company: "LogiPrime SA", shipper: "FastGoods Ltd", weight: "950 kg", departure: "Mar 8, 10:00", eta: "Mar 8, 16:00", status: "in-transit", value: "€1,800", sla: "at-risk", dispute: true, podSubmitted: false },
  { id: "#SHP-4517", origin: "Vienna", destination: "Prague", truck: "T-067", company: "NordFreight AS", shipper: "EcoShip GmbH", weight: "1,500 kg", departure: "Mar 7, 07:00", eta: "Mar 7, 12:00", status: "delivered", value: "€2,600", sla: "met", dispute: false, podSubmitted: true },
  { id: "#SHP-4516", origin: "Hamburg", destination: "Copenhagen", truck: "T-098", company: "TransEurope GmbH", shipper: "SeaLink BV", weight: "4,100 kg", departure: "Mar 8, 06:00", eta: "Mar 8, 14:00", status: "in-transit", value: "€6,300", sla: "on-track", dispute: false, podSubmitted: false },
  { id: "#SHP-4515", origin: "Zurich", destination: "Munich", truck: "T-134", company: "LogiPrime SA", shipper: "HeavyHaul AG", weight: "2,800 kg", departure: "Mar 7, 09:00", eta: "Mar 7, 15:00", status: "delivered", value: "€3,900", sla: "delayed", dispute: true, podSubmitted: true },
];

const slaColors: Record<string, string> = {
  "on-track": "bg-accent/10 text-accent",
  "met": "bg-accent/10 text-accent",
  "at-risk": "bg-warning/10 text-warning",
  "delayed": "bg-destructive/10 text-destructive",
  "pending": "bg-secondary text-muted-foreground",
};

const AdminShipmentsPage = () => {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedShipment, setSelectedShipment] = useState<typeof adminShipments[0] | null>(null);

  const filtered = useMemo(() => {
    return adminShipments.filter((s) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || s.id.toLowerCase().includes(q) || s.origin.toLowerCase().includes(q) || s.destination.toLowerCase().includes(q) || s.company.toLowerCase().includes(q) || s.shipper.toLowerCase().includes(q);
      const matchesTab = tab === "all" ||
        (tab === "active" && (s.status === "in-transit" || s.status === "pending")) ||
        (tab === "delivered" && s.status === "delivered") ||
        (tab === "disputes" && s.dispute);
      return matchesSearch && matchesTab;
    });
  }, [search, tab]);

  const totalValue = adminShipments.reduce((sum, s) => sum + parseInt(s.value.replace(/[^\d]/g, "")), 0);
  const disputeCount = adminShipments.filter(s => s.dispute).length;
  const atRiskCount = adminShipments.filter(s => s.sla === "at-risk" || s.sla === "delayed").length;
  const deliveredCount = adminShipments.filter(s => s.status === "delivered").length;

  return (
    <AppLayout title="Shipment Oversight" subtitle="Platform-wide shipment monitoring">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Shipments", value: String(adminShipments.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Delivered", value: String(deliveredCount), color: "text-accent", bg: "bg-accent/10" },
          { icon: DollarSign, label: "Total Value", value: `€${(totalValue / 1000).toFixed(1)}K`, color: "text-primary", bg: "bg-primary/10" },
          { icon: AlertTriangle, label: "SLA At Risk", value: String(atRiskCount), color: "text-warning", bg: "bg-warning/10" },
          { icon: ShieldCheck, label: "Disputes", value: String(disputeCount), color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* SLA Overview */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-semibold">SLA Compliance</h3>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "On Track", count: adminShipments.filter(s => s.sla === "on-track").length, color: "bg-accent" },
            { label: "Met", count: adminShipments.filter(s => s.sla === "met").length, color: "bg-accent" },
            { label: "At Risk", count: adminShipments.filter(s => s.sla === "at-risk").length, color: "bg-warning" },
            { label: "Delayed", count: adminShipments.filter(s => s.sla === "delayed").length, color: "bg-destructive" },
          ].map(({ label, count, color }) => (
            <div key={label} className="bg-secondary/30 rounded-lg p-2.5 text-center">
              <p className="text-lg font-bold">{count}</p>
              <p className="text-[9px] text-muted-foreground">{label}</p>
              <div className="bg-secondary/50 rounded-full h-1 mt-1.5 overflow-hidden">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${(count / adminShipments.length) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <Tabs value={tab} onValueChange={setTab} className="w-full sm:w-auto">
          <TabsList className="bg-secondary/50">
            <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
            <TabsTrigger value="active" className="text-xs">Active</TabsTrigger>
            <TabsTrigger value="delivered" className="text-xs">Delivered</TabsTrigger>
            <TabsTrigger value="disputes" className="text-xs">
              Disputes {disputeCount > 0 && <span className="ml-1 bg-destructive/20 text-destructive px-1.5 rounded-full text-[9px]">{disputeCount}</span>}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search shipments, companies..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Shipment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((s, i) => (
          <div key={s.id} className={`glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer ${s.dispute ? "border-destructive/30" : ""}`}
            style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => setSelectedShipment(s)}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-primary">{s.id}</span>
                <StatusBadge status={s.status} />
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${slaColors[s.sla]}`}>
                  SLA: {s.sla}
                </span>
                {s.dispute && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
              </div>
            </div>

            {/* Companies */}
            <div className="flex items-center gap-3 mb-2.5 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> {s.company}</span>
              <span>→</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {s.shipper}</span>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              <span className="text-xs font-medium">{s.origin}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium">{s.destination}</span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-[10px] text-muted-foreground">
              <span>Truck: <span className="text-foreground font-medium">{s.truck}</span></span>
              <span>Weight: <span className="text-foreground font-medium">{s.weight}</span></span>
              <span>Value: <span className="text-primary font-medium">{s.value}</span></span>
              <span>POD: <span className={`font-medium ${s.podSubmitted ? "text-accent" : "text-warning"}`}>{s.podSubmitted ? "✓" : "—"}</span></span>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Sheet */}
      <Sheet open={!!selectedShipment} onOpenChange={() => setSelectedShipment(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedShipment && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <SheetTitle className="text-base font-display flex items-center gap-2">
                  {selectedShipment.id}
                  <StatusBadge status={selectedShipment.status} />
                  {selectedShipment.dispute && <AlertTriangle className="h-4 w-4 text-destructive" />}
                </SheetTitle>
                <SheetDescription>{selectedShipment.origin} → {selectedShipment.destination}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4 pb-4">
                {/* Parties */}
                <div className="glass rounded-xl p-3">
                  <h4 className="text-[10px] text-muted-foreground mb-2">Parties</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Carrier</span><span className="font-medium">{selectedShipment.company}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Shipper</span><span className="font-medium">{selectedShipment.shipper}</span></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Truck", value: selectedShipment.truck },
                    { label: "Weight", value: selectedShipment.weight },
                    { label: "Value", value: selectedShipment.value },
                    { label: "Departure", value: selectedShipment.departure },
                    { label: "ETA", value: selectedShipment.eta },
                    { label: "POD", value: selectedShipment.podSubmitted ? "Submitted ✓" : "Pending" },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>

                {/* SLA Status */}
                <div className={`rounded-xl p-3 text-xs flex items-center gap-2 ${slaColors[selectedShipment.sla]}`}>
                  {selectedShipment.sla === "at-risk" || selectedShipment.sla === "delayed" ? (
                    <><AlertTriangle className="h-4 w-4" /><span className="font-medium">SLA {selectedShipment.sla} — requires attention</span></>
                  ) : (
                    <><CheckCircle2 className="h-4 w-4" /><span className="font-medium">SLA {selectedShipment.sla}</span></>
                  )}
                </div>

                {/* Dispute flag */}
                {selectedShipment.dispute && (
                  <div className="bg-destructive/10 rounded-xl p-3 text-xs">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                      <span className="font-semibold text-destructive">Active Dispute</span>
                    </div>
                    <p className="text-muted-foreground">Review and resolve the dispute between carrier and shipper.</p>
                    <Button size="sm" className="mt-2 text-xs" onClick={() => { toast.info("Opening dispute resolution..."); setSelectedShipment(null); }}>
                      Resolve Dispute
                    </Button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="outline" size="sm" className="text-xs border-border/30" onClick={() => toast.info("Generating report...")}>
                    <FileText className="h-3.5 w-3.5 mr-1" /> Full Report
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs border-border/30" onClick={() => toast.info("Contacting carrier...")}>
                    <Building2 className="h-3.5 w-3.5 mr-1" /> Contact Carrier
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
};

/* ─── Driver Shipments (kept from original) ─── */
const driverDeliveries = [
  { id: "DEL-001", pickup: "Amsterdam Hub", dropoff: "Berlin Depot", goods: "12 pallets electronics", weight: "2,400 kg", date: "Today", time: "08:00 — 14:30", status: "in-progress", shipper: "FastGoods Ltd", earnings: "€85", rating: null, podSubmitted: false, distance: "660 km",
    timeline: [{ step: "Assigned", time: "07:30", done: true },{ step: "Picked up", time: "08:15", done: true },{ step: "In Transit", time: "08:20", done: true },{ step: "Arrived", time: "—", done: false },{ step: "Delivered", time: "—", done: false }] },
  { id: "DEL-002", pickup: "Berlin Depot", dropoff: "Prague Warehouse", goods: "8 pallets textiles", weight: "1,800 kg", date: "Today", time: "15:30 — 21:00", status: "upcoming", shipper: "EcoShip GmbH", earnings: "€72", rating: null, podSubmitted: false, distance: "350 km",
    timeline: [{ step: "Assigned", time: "06:00", done: true },{ step: "Picked up", time: "—", done: false },{ step: "In Transit", time: "—", done: false },{ step: "Arrived", time: "—", done: false },{ step: "Delivered", time: "—", done: false }] },
  { id: "DEL-098", pickup: "Munich Center", dropoff: "Zurich Depot", goods: "4 pallets machinery", weight: "3,800 kg", date: "Yesterday", time: "06:00 — 12:00", status: "delivered", shipper: "HeavyHaul AG", earnings: "€110", rating: 5, podSubmitted: true, distance: "310 km",
    timeline: [{ step: "Assigned", time: "05:30", done: true },{ step: "Picked up", time: "06:10", done: true },{ step: "In Transit", time: "06:15", done: true },{ step: "Arrived", time: "11:40", done: true },{ step: "Delivered", time: "11:55", done: true }] },
];

const DriverShipmentsPage = () => {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedDelivery, setSelectedDelivery] = useState<typeof driverDeliveries[0] | null>(null);

  const filtered = useMemo(() => {
    return driverDeliveries.filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.id.toLowerCase().includes(q) || d.pickup.toLowerCase().includes(q) || d.dropoff.toLowerCase().includes(q);
      const matchesTab = tab === "all" || (tab === "active" && (d.status === "in-progress" || d.status === "upcoming")) || (tab === "completed" && d.status === "delivered");
      return matchesSearch && matchesTab;
    });
  }, [search, tab]);

  const totalEarnings = driverDeliveries.filter(d => d.status === "delivered").reduce((sum, d) => sum + parseInt(d.earnings.replace("€", "")), 0);

  return (
    <AppLayout title="My Deliveries" subtitle="Track and review your deliveries">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Jobs", value: String(driverDeliveries.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Earnings", value: `€${totalEarnings}`, color: "text-accent", bg: "bg-accent/10" },
          { icon: Star, label: "Rating", value: "5.0", color: "text-warning", bg: "bg-warning/10" },
          { icon: Route, label: "Distance", value: "970 km", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center mb-2`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-xl font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((d, i) => (
          <div key={d.id} className={`glass rounded-xl p-4 cursor-pointer hover:border-primary/20 transition-all animate-fade-in ${d.status === "in-progress" ? "border-primary/30" : ""}`}
            style={{ animationDelay: `${i * 60}ms` }}
            onClick={() => setSelectedDelivery(d)}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${d.status === "delivered" ? "bg-primary/10 text-primary" : d.status === "in-progress" ? "gradient-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                  {d.status === "delivered" ? <CheckCircle2 className="h-5 w-5" /> : d.status === "in-progress" ? <Truck className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2"><span className="text-sm font-mono font-bold text-primary">{d.id}</span><StatusBadge status={d.status} /></div>
                  <p className="text-xs text-muted-foreground mt-0.5">{d.date} · {d.shipper}</p>
                </div>
              </div>
              <p className="text-sm font-bold">{d.earnings}</p>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-accent shrink-0" /><span className="text-xs font-medium truncate">{d.pickup}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" /><span className="text-xs font-medium truncate">{d.dropoff}</span>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!selectedDelivery} onOpenChange={() => setSelectedDelivery(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border/40">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">{selectedDelivery?.id} {selectedDelivery && <StatusBadge status={selectedDelivery.status} />}</DialogTitle>
            <DialogDescription>{selectedDelivery?.shipper}</DialogDescription>
          </DialogHeader>
          {selectedDelivery && (
            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[{ label: "Goods", value: selectedDelivery.goods },{ label: "Weight", value: selectedDelivery.weight },{ label: "Distance", value: selectedDelivery.distance },{ label: "Earnings", value: selectedDelivery.earnings, highlight: true }].map(({ label, value, highlight }) => (
                  <div key={label} className="bg-secondary/50 rounded-lg p-2.5"><p className="text-muted-foreground">{label}</p><p className={`font-medium mt-0.5 ${highlight ? "text-primary" : ""}`}>{value}</p></div>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold mb-2">Timeline</p>
                <div className="space-y-0">
                  {selectedDelivery.timeline.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-3.5 w-3.5 rounded-full border-2 ${step.done ? "bg-primary border-primary" : "border-border bg-card"}`} />
                        {i < selectedDelivery.timeline.length - 1 && <div className={`w-0.5 h-6 ${step.done ? "bg-primary/40" : "bg-border/30"}`} />}
                      </div>
                      <div className="pb-1 flex items-center gap-2">
                        <p className={`text-xs font-medium ${step.done ? "text-foreground" : "text-muted-foreground"}`}>{step.step}</p>
                        <span className="text-[10px] text-muted-foreground">{step.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

/* ─── Generic Shipments (transport_company / business) ─── */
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
      const matchesSearch = !search || s.id.toLowerCase().includes(q) || s.origin.toLowerCase().includes(q) || s.destination.toLowerCase().includes(q);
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
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0"><Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}</Button>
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
          <div key={s.id} className="glass rounded-xl p-5 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 80}ms` }}
            onClick={() => setSelectedShipment(s)}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-primary">{s.id}</span>
              <StatusBadge status={s.status} />
            </div>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="h-3.5 w-3.5 text-accent" /><span className="text-sm font-medium">{s.origin}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <MapPin className="h-3.5 w-3.5 text-primary" /><span className="text-sm font-medium">{s.destination}</span>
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
                {[{ label: "Truck", value: selectedShipment.truck },{ label: "Weight", value: selectedShipment.weight },{ label: "Departure", value: selectedShipment.departure },{ label: "ETA", value: selectedShipment.eta }].map(({ label, value }) => (
                  <div key={label} className="bg-secondary/50 rounded-lg p-2.5"><p className="text-muted-foreground">{label}</p><p className="font-medium mt-0.5">{value}</p></div>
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
  if (role === "admin") return <AdminShipmentsPage />;
  if (role === "driver") return <DriverShipmentsPage />;
  return <GenericShipmentsPage />;
};

export default ShipmentsPage;
