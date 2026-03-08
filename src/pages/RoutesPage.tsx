import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { DeliveryMap } from "@/components/DeliveryMap";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  MapPin, Navigation, Clock, Fuel, Phone,
  CheckCircle2, ArrowRight, Search, Filter, Route,
  Package, Truck, Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/* ═══════ Driver Routes Page ═══════ */
const DriverRoutesPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loads, setLoads] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase.from("loads").select("*");
    setLoads((data || []).filter(l => !["delivered", "invoiced", "draft"].includes(l.status)));
    setLoading(false);
  };

  const activeLoad = loads[0];

  const handleStatusUpdate = async (loadId: string, newStatus: string) => {
    const timestampField = newStatus === "picked_up" ? "picked_up_at" : newStatus === "in_transit" ? "in_transit_at" : newStatus === "delivered" ? "delivered_at" : null;
    const update: any = { status: newStatus };
    if (timestampField) update[timestampField] = new Date().toISOString();

    const { error } = await supabase.from("loads").update(update).eq("id", loadId);
    if (error) {
      toast.error("Failed to update status");
    } else {
      toast.success(`Status updated to ${newStatus.replace("_", " ")}`);
      fetchData();
    }
  };

  const getNextStatus = (current: string) => {
    const flow: Record<string, string> = { assigned: "picked_up", picked_up: "in_transit", in_transit: "delivered" };
    return flow[current] || null;
  };

  return (
    <AppLayout title="My Route" subtitle="Today's delivery route">
      <div className="max-w-4xl mx-auto space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : loads.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <Route className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Active Routes</h3>
            <p className="text-sm text-muted-foreground">You don't have any active deliveries assigned right now.</p>
          </div>
        ) : (
          <>
            {/* Map */}
            {activeLoad && (activeLoad.pickup_lat && activeLoad.delivery_lat) && (
              <div className="glass rounded-2xl overflow-hidden animate-fade-in">
                <DeliveryMap
                  pickup={[Number(activeLoad.pickup_lat), Number(activeLoad.pickup_lng)]}
                  dropoff={[Number(activeLoad.delivery_lat), Number(activeLoad.delivery_lng)]}
                  current={[Number(activeLoad.pickup_lat), Number(activeLoad.pickup_lng)]}
                  className="h-[220px] md:h-[300px]"
                />
              </div>
            )}

            {/* Active Load Card */}
            {activeLoad && (
              <div className="glass rounded-xl p-4 animate-fade-in border border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                    <Navigation className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-mono font-bold text-primary">{activeLoad.load_number}</span>
                      <StatusBadge status={activeLoad.status} />
                    </div>
                    <p className="text-sm font-bold font-display">{activeLoad.pickup_city} → {activeLoad.delivery_city}</p>
                    <p className="text-[10px] text-muted-foreground">{activeLoad.cargo_description}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 text-[10px]">
                  <div className="bg-secondary/40 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{activeLoad.weight_kg || 0} kg</p>
                    <p className="text-muted-foreground">Weight</p>
                  </div>
                  <div className="bg-secondary/40 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{activeLoad.pickup_date}</p>
                    <p className="text-muted-foreground">Pickup</p>
                  </div>
                  <div className="bg-secondary/40 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{activeLoad.rate ? `€${Number(activeLoad.rate).toLocaleString()}` : "—"}</p>
                    <p className="text-muted-foreground">Rate</p>
                  </div>
                </div>
                {getNextStatus(activeLoad.status) && (
                  <Button className="w-full mt-3 gradient-primary text-primary-foreground" onClick={() => handleStatusUpdate(activeLoad.id, getNextStatus(activeLoad.status)!)}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Mark as {getNextStatus(activeLoad.status)!.replace("_", " ")}
                  </Button>
                )}
              </div>
            )}

            {/* All Active Loads */}
            {loads.length > 1 && (
              <div className="glass rounded-2xl p-4 animate-fade-in">
                <h3 className="text-sm font-semibold mb-3">Other Active Loads ({loads.length - 1})</h3>
                <div className="space-y-2">
                  {loads.slice(1).map(load => (
                    <div key={load.id} className="bg-secondary/30 rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-mono font-bold text-primary">{load.load_number}</p>
                        <p className="text-[10px] text-muted-foreground">{load.pickup_city} → {load.delivery_city}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={load.status} />
                        {getNextStatus(load.status) && (
                          <Button size="sm" variant="outline" className="text-[10px] h-6" onClick={() => handleStatusUpdate(load.id, getNextStatus(load.status)!)}>
                            Next
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
};

/* ═══════ MSME Routes (booking-based) ═══════ */
const MSMERoutesPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const [bookingsRes, profilesRes] = await Promise.all([
        supabase.from("bookings").select("*").eq("business_id", user.id).order("created_at", { ascending: false }),
        supabase.from("profiles").select("user_id, full_name"),
      ]);
      setBookings(bookingsRes.data || []);
      const names: Record<string, string> = {};
      (profilesRes.data || []).forEach((p: any) => { names[p.user_id] = p.full_name || "Transport Co."; });
      setCompanyNames(names);
      setLoading(false);
    };
    load();
  }, [user]);

  // Group bookings into routes
  const routes = useMemo(() => {
    const map: Record<string, { origin: string; destination: string; count: number; statuses: string[]; totalSpent: number; carriers: Set<string> }> = {};
    bookings.forEach(b => {
      const key = `${b.pickup_city || "?"}-${b.delivery_city || "?"}`;
      if (!map[key]) map[key] = { origin: b.pickup_city || "?", destination: b.delivery_city || "?", count: 0, statuses: [], totalSpent: 0, carriers: new Set() };
      map[key].count++;
      map[key].statuses.push(b.status);
      map[key].totalSpent += Number(b.offered_price) || 0;
      map[key].carriers.add(b.transport_company_id);
    });
    return Object.entries(map).map(([id, v]) => ({
      id,
      ...v,
      carriersCount: v.carriers.size,
      status: v.statuses.some(s => s === "confirmed" || s === "pending") ? "active" : v.statuses.some(s => s === "delivered") ? "completed" : "inactive",
    }));
  }, [bookings]);

  const filtered = useMemo(() => {
    return routes.filter(r => {
      const q = search.toLowerCase();
      return !search || r.origin.toLowerCase().includes(q) || r.destination.toLowerCase().includes(q);
    });
  }, [routes, search]);

  return (
    <AppLayout title="My Routes" subtitle="Routes you've shipped on">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Route, label: "Total Routes", value: String(routes.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Package, label: "Total Bookings", value: String(bookings.length), color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Active", value: String(routes.filter(r => r.status === "active").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: Gauge, label: "Spent", value: `€${routes.reduce((s, r) => s + r.totalSpent, 0).toLocaleString()}`, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search routes..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Route className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No routes yet</p>
          <p className="text-xs text-muted-foreground mt-1">Book spaces from the marketplace to see your routes here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((route, i) => (
            <div key={route.id} className="glass rounded-xl p-5 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-primary">{route.origin.slice(0, 3).toUpperCase()}→{route.destination.slice(0, 3).toUpperCase()}</span>
                <StatusBadge status={route.status} />
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex flex-col items-center">
                  <MapPin className="h-4 w-4 text-accent" />
                  <div className="w-px h-6 bg-border/50" />
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{route.origin}</p>
                  <div className="flex items-center gap-1 my-1"><ArrowRight className="h-3 w-3 text-muted-foreground" /></div>
                  <p className="text-sm font-semibold">{route.destination}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] border-t border-border/20 pt-3">
                <div className="text-center">
                  <p className="font-bold text-foreground">{route.count}</p>
                  <p className="text-muted-foreground">Bookings</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground">{route.carriersCount}</p>
                  <p className="text-muted-foreground">Carriers</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-primary">€{route.totalSpent.toLocaleString()}</p>
                  <p className="text-muted-foreground">Spent</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

/* ═══════ Generic Routes (transport_company) ═══════ */
const GenericRoutesPage = () => {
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

  const routes = useMemo(() => {
    const map: Record<string, { origin: string; destination: string; count: number; statuses: string[] }> = {};
    loads.forEach(l => {
      const key = `${l.pickup_city}-${l.delivery_city}`;
      if (!map[key]) map[key] = { origin: l.pickup_city, destination: l.delivery_city, count: 0, statuses: [] };
      map[key].count++;
      map[key].statuses.push(l.status);
    });
    return Object.entries(map).map(([id, v]) => ({
      id,
      ...v,
      status: v.statuses.some(s => s === "in_transit" || s === "picked_up") ? "active" : "idle",
    }));
  }, [loads]);

  const filtered = useMemo(() => {
    return routes.filter(r => {
      const q = search.toLowerCase();
      const matchesSearch = !search || r.origin.toLowerCase().includes(q) || r.destination.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [routes, search, statusFilter]);

  return (
    <AppLayout title="Routes" subtitle="Route configuration and tracking">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search routes..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("idle")}>Idle</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No routes found. Create loads to see routes here.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((route, i) => (
            <div key={route.id} className="glass rounded-xl p-5 hover:border-primary/20 transition-all animate-fade-in cursor-pointer"
              style={{ animationDelay: `${i * 80}ms` }}
              onClick={() => toast.info(`${route.origin} → ${route.destination}`, { description: `${route.count} loads on this route` })}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-primary">{route.origin.slice(0, 3).toUpperCase()}→{route.destination.slice(0, 3).toUpperCase()}</span>
                <StatusBadge status={route.status} />
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex flex-col items-center">
                  <MapPin className="h-4 w-4 text-accent" />
                  <div className="w-px h-6 bg-border/50" />
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{route.origin}</p>
                  <div className="flex items-center gap-1 my-1"><ArrowRight className="h-3 w-3 text-muted-foreground" /></div>
                  <p className="text-sm font-semibold">{route.destination}</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm border-t border-border/20 pt-3">
                <span className="text-muted-foreground">Loads: <span className="font-medium text-foreground">{route.count}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

const RoutesPage = () => {
  const { role } = useAuth();
  if (role === "driver") return <DriverRoutesPage />;
  if (role === "business") return <MSMERoutesPage />;
  return <GenericRoutesPage />;
};

export default RoutesPage;
