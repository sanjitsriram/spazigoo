import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { PdfDownloadButton } from "@/components/PdfDownloadButton";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Search, Filter, Package, CheckCircle2, Clock,
  MapPin, DollarSign, Truck, ArrowRight, Eye,
  Building2, AlertTriangle, ShieldCheck, Users, BarChart3,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

/* ─── Admin Shipments ─── */
const AdminShipmentsPage = () => {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loads, setLoads] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const [loadsRes, profilesRes] = await Promise.all([
      supabase.from("loads").select("*"),
      supabase.from("profiles").select("*"),
    ]);
    setLoads(loadsRes.data || []);
    setProfiles(profilesRes.data || []);
    setLoading(false);
  };

  const getCompanyName = (id: string) => profiles.find(p => p.user_id === id)?.full_name || "Unknown";

  const filtered = useMemo(() => {
    return loads.filter(s => {
      const q = search.toLowerCase();
      const matchesSearch = !search || s.load_number.toLowerCase().includes(q) || s.pickup_city.toLowerCase().includes(q) || s.delivery_city.toLowerCase().includes(q) || getCompanyName(s.company_id).toLowerCase().includes(q);
      const matchesTab = tab === "all" ||
        (tab === "active" && !["delivered", "invoiced", "draft"].includes(s.status)) ||
        (tab === "delivered" && s.status === "delivered");
      return matchesSearch && matchesTab;
    });
  }, [loads, search, tab, profiles]);

  const totalValue = loads.reduce((sum, s) => sum + (Number(s.rate) || 0), 0);
  const deliveredCount = loads.filter(s => s.status === "delivered").length;

  return (
    <AppLayout title="Shipment Oversight" subtitle="Platform-wide shipment monitoring">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Shipments", value: String(loads.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Delivered", value: String(deliveredCount), color: "text-accent", bg: "bg-accent/10" },
          { icon: DollarSign, label: "Total Value", value: `€${(totalValue / 1000).toFixed(1)}K`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Truck, label: "In Transit", value: String(loads.filter(s => s.status === "in_transit" || s.status === "picked_up").length), color: "text-warning", bg: "bg-warning/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <Tabs value={tab} onValueChange={setTab} className="w-full sm:w-auto">
          <TabsList className="bg-secondary/50">
            <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
            <TabsTrigger value="active" className="text-xs">Active</TabsTrigger>
            <TabsTrigger value="delivered" className="text-xs">Delivered</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search shipments, companies..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No shipments found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((s, i) => (
            <div key={s.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer"
              style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => setSelectedShipment(s)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-primary">{s.load_number}</span>
                  <StatusBadge status={s.status} />
                </div>
                {s.rate && <span className="text-xs font-bold text-primary">€{Number(s.rate).toLocaleString()}</span>}
              </div>
              <div className="flex items-center gap-1.5 mb-2 text-[10px] text-muted-foreground">
                <Building2 className="h-3 w-3" /> {getCompanyName(s.company_id)}
              </div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                <span className="text-xs font-medium">{s.pickup_city}</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-medium">{s.delivery_city}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                <span>Weight: <span className="text-foreground font-medium">{s.weight_kg || 0} kg</span></span>
                <span>Pickup: <span className="text-foreground font-medium">{s.pickup_date}</span></span>
                <span>Cargo: <span className="text-foreground font-medium truncate">{s.cargo_description?.slice(0, 20)}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Sheet open={!!selectedShipment} onOpenChange={() => setSelectedShipment(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedShipment && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <SheetTitle className="text-base font-display flex items-center gap-2">
                  {selectedShipment.load_number}
                  <StatusBadge status={selectedShipment.status} />
                </SheetTitle>
                <SheetDescription>{selectedShipment.pickup_city} → {selectedShipment.delivery_city}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4 pb-4">
                <div className="glass rounded-xl p-3">
                  <h4 className="text-[10px] text-muted-foreground mb-2">Company</h4>
                  <p className="text-sm font-medium">{getCompanyName(selectedShipment.company_id)}</p>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Cargo", value: selectedShipment.cargo_description },
                    { label: "Weight", value: `${selectedShipment.weight_kg || 0} kg` },
                    { label: "Rate", value: `€${Number(selectedShipment.rate || 0).toLocaleString()}` },
                    { label: "Pickup Date", value: selectedShipment.pickup_date },
                    { label: "Delivery Date", value: selectedShipment.delivery_date || "—" },
                    { label: "Status", value: selectedShipment.status },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-2">
                  <PdfDownloadButton loadId={selectedShipment.id} label="Download Documents" className="flex-1" />
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
};

/* ─── Driver Shipments ─── */
const DriverShipmentsPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loads, setLoads] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase.from("loads").select("*");
    setLoads(data || []);
    setLoading(false);
  };

  const filtered = useMemo(() => {
    return loads.filter(d => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.load_number.toLowerCase().includes(q) || d.pickup_city.toLowerCase().includes(q) || d.delivery_city.toLowerCase().includes(q);
      const matchesTab = tab === "all" || (tab === "active" && !["delivered", "invoiced", "draft"].includes(d.status)) || (tab === "completed" && d.status === "delivered");
      return matchesSearch && matchesTab;
    });
  }, [loads, search, tab]);

  return (
    <AppLayout title="My Deliveries" subtitle="Track and manage your deliveries">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Jobs", value: String(loads.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Delivered", value: String(loads.filter(l => l.status === "delivered").length), color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Active", value: String(loads.filter(l => !["delivered", "invoiced", "draft"].includes(l.status)).length), color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Total Value", value: `€${(loads.reduce((s, l) => s + (Number(l.rate) || 0), 0) / 1000).toFixed(1)}K`, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center mb-2`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-xl font-bold font-display">{loading ? "—" : value}</p>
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

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No deliveries assigned yet</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((d, i) => (
            <div key={d.id} className={`glass rounded-xl p-4 cursor-pointer hover:border-primary/20 transition-all animate-fade-in ${!["delivered", "invoiced", "draft"].includes(d.status) ? "border-primary/30" : ""}`}
              style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${d.status === "delivered" ? "bg-primary/10 text-primary" : "gradient-primary text-primary-foreground"}`}>
                    {d.status === "delivered" ? <CheckCircle2 className="h-5 w-5" /> : <Truck className="h-5 w-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2"><span className="text-sm font-mono font-bold text-primary">{d.load_number}</span><StatusBadge status={d.status} /></div>
                    <p className="text-xs text-muted-foreground mt-0.5">{d.pickup_date} · {d.cargo_description?.slice(0, 30)}</p>
                  </div>
                </div>
                {d.rate && <p className="text-sm font-bold">€{Number(d.rate).toLocaleString()}</p>}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-accent shrink-0" /><span className="text-xs font-medium truncate">{d.pickup_city}</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" /><span className="text-xs font-medium truncate">{d.delivery_city}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

/* ─── Generic Shipments (transport_company / business) ─── */
const GenericShipmentsPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loads, setLoads] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data } = await supabase.from("loads").select("*").eq("company_id", user.id);
      setLoads(data || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const filtered = useMemo(() => {
    return loads.filter(s => {
      const q = search.toLowerCase();
      const matchesSearch = !search || s.load_number.toLowerCase().includes(q) || s.pickup_city.toLowerCase().includes(q) || s.delivery_city.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [loads, search, statusFilter]);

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
            <DropdownMenuItem onClick={() => setStatusFilter("in_transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("delivered")}>Delivered</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("draft")}>Draft</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No shipments yet</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((s, i) => (
            <div key={s.id} className="glass rounded-xl p-5 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold text-primary">{s.load_number}</span>
                <StatusBadge status={s.status} />
              </div>
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-3.5 w-3.5 text-accent" /><span className="text-sm font-medium">{s.pickup_city}</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
                <MapPin className="h-3.5 w-3.5 text-primary" /><span className="text-sm font-medium">{s.delivery_city}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                <span>Weight: <span className="text-foreground font-medium">{s.weight_kg || 0} kg</span></span>
                <span>Rate: <span className="text-foreground font-medium">€{Number(s.rate || 0).toLocaleString()}</span></span>
                <span>Date: <span className="text-foreground font-medium">{s.pickup_date}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

/* ─── MSME Shipments (bookings-based) ─── */
const MSMEShipmentsPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    const [bookingsRes, profilesRes] = await Promise.all([
      supabase.from("bookings").select("*").eq("business_id", user!.id).order("created_at", { ascending: false }),
      supabase.from("profiles").select("user_id, full_name"),
    ]);
    setBookings(bookingsRes.data || []);
    const names: Record<string, string> = {};
    (profilesRes.data || []).forEach((p: any) => { names[p.user_id] = p.full_name || "Transport Co."; });
    setCompanyNames(names);
    setLoading(false);
  };

  const filtered = useMemo(() => {
    return bookings.filter(b => {
      const q = search.toLowerCase();
      const matchesSearch = !search ||
        (b.pickup_city || "").toLowerCase().includes(q) ||
        (b.delivery_city || "").toLowerCase().includes(q) ||
        (b.cargo_description || "").toLowerCase().includes(q);
      const matchesTab = tab === "all" ||
        (tab === "active" && !["cancelled", "rejected", "delivered"].includes(b.status)) ||
        (tab === "delivered" && b.status === "delivered") ||
        (tab === "cancelled" && ["cancelled", "rejected"].includes(b.status));
      return matchesSearch && matchesTab;
    });
  }, [bookings, search, tab]);

  const activeCount = bookings.filter(b => !["cancelled", "rejected", "delivered"].includes(b.status)).length;
  const deliveredCount = bookings.filter(b => b.status === "delivered").length;
  const totalSpent = bookings.filter(b => b.status === "confirmed" || b.status === "delivered").reduce((s, b) => s + (Number(b.offered_price) || 0), 0);

  const getTimeAgo = (d: string) => {
    const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  const steps = ["pending", "confirmed", "picked_up", "in_transit", "delivered"];
  const stepLabels: Record<string, string> = { pending: "Booked", confirmed: "Confirmed", picked_up: "Picked Up", in_transit: "In Transit", delivered: "Delivered" };

  return (
    <AppLayout title="My Shipments" subtitle="Track all your booked shipments">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total", value: String(bookings.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Truck, label: "Active", value: String(activeCount), color: "text-warning", bg: "bg-warning/10" },
          { icon: CheckCircle2, label: "Delivered", value: String(deliveredCount), color: "text-accent", bg: "bg-accent/10" },
          { icon: DollarSign, label: "Spent", value: `€${totalSpent > 1000 ? (totalSpent / 1000).toFixed(1) + "K" : totalSpent}`, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
        <Tabs value={tab} onValueChange={setTab} className="w-full sm:w-auto">
          <TabsList className="bg-secondary/50">
            <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
            <TabsTrigger value="active" className="text-xs">Active</TabsTrigger>
            <TabsTrigger value="delivered" className="text-xs">Delivered</TabsTrigger>
            <TabsTrigger value="cancelled" className="text-xs">Cancelled</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by city, cargo..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No shipments found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((b, i) => {
            const currentIdx = steps.indexOf(b.status);
            const progressPct = currentIdx >= 0 ? Math.max(0, (currentIdx / (steps.length - 1)) * 100) : 0;
            const isCancelled = ["cancelled", "rejected"].includes(b.status);
            return (
              <div key={b.id} className={`glass rounded-xl p-4 animate-fade-in ${isCancelled ? "opacity-60" : ""}`} style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      <span className="text-sm font-semibold">{b.pickup_city}</span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      <span className="text-sm font-semibold">{b.delivery_city}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{b.cargo_description || "Cargo"} · {getTimeAgo(b.created_at)}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>

                {!isCancelled && currentIdx >= 0 && (
                  <div className="mb-2">
                    <Progress value={progressPct} className="h-1 mb-1.5" />
                    <div className="flex justify-between text-[8px] text-muted-foreground">
                      {steps.map((step, idx) => (
                        <span key={step} className={idx <= currentIdx ? "text-primary font-medium" : ""}>{stepLabels[step]}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs mt-2">
                  <span className="text-muted-foreground">{companyNames[b.transport_company_id] || "Transport Co."}</span>
                  <div className="flex items-center gap-2">
                    {(b.status === "confirmed" || b.status === "delivered") && (
                      <PdfDownloadButton bookingId={b.id} size="sm" className="text-[10px] h-6" />
                    )}
                    <span className="text-muted-foreground">{b.weight_kg || 0} kg</span>
                    <span className="font-bold text-primary">€{b.offered_price || 0}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
};

const ShipmentsPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminShipmentsPage />;
  if (role === "driver") return <DriverShipmentsPage />;
  if (role === "business") return <MSMEShipmentsPage />;
  return <GenericShipmentsPage />;
};

export default ShipmentsPage;
