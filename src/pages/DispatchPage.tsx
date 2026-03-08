import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import {
  Search, Filter, Package, Truck, MapPin, Clock,
  ArrowRight, DollarSign, Send, Building2, Eye, ShieldCheck,
  AlertTriangle, CheckCircle2, Ban, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublishSpaceModal } from "@/components/PublishSpaceModal";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";

/* ─── Admin Dispatch ─── */
const AdminDispatchPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedDispatch, setSelectedDispatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const [spacesRes, profilesRes] = await Promise.all([
      supabase.from("free_spaces").select("*"),
      supabase.from("profiles").select("*"),
    ]);
    setSpaces(spacesRes.data || []);
    setProfiles(profilesRes.data || []);
    setLoading(false);
  };

  const getCompanyName = (id: string) => profiles.find(p => p.user_id === id)?.full_name || "Unknown";

  const enriched = useMemo(() => spaces.map(s => ({
    ...s,
    companyName: getCompanyName(s.company_id),
  })), [spaces, profiles]);

  const filtered = useMemo(() => {
    return enriched.filter(d => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.origin_city.toLowerCase().includes(q) || d.destination_city.toLowerCase().includes(q) || d.companyName.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [enriched, search, statusFilter]);

  const totalRevenue = spaces.reduce((sum, d) => sum + (Number(d.price_flat) || 0), 0);

  return (
    <AppLayout title="Dispatch Oversight" subtitle="Monitor all platform dispatches">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Send, label: "Total Spaces", value: String(spaces.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Package, label: "Available", value: String(spaces.filter(d => d.status === "available").length), color: "text-accent", bg: "bg-accent/10" },
          { icon: CheckCircle2, label: "Booked", value: String(spaces.filter(d => d.status === "booked").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Total Value", value: `€${(totalRevenue / 1000).toFixed(1)}K`, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Revenue by Company */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-semibold">Spaces by Company</h3>
        </div>
        <div className="space-y-2.5">
          {(() => {
            const compMap: Record<string, { name: string; count: number }> = {};
            enriched.forEach(d => {
              if (!compMap[d.company_id]) compMap[d.company_id] = { name: d.companyName, count: 0 };
              compMap[d.company_id].count++;
            });
            const arr = Object.values(compMap).sort((a, b) => b.count - a.count).slice(0, 5);
            const max = Math.max(...arr.map(c => c.count), 1);
            return arr.map(c => (
              <div key={c.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground flex items-center gap-1.5"><Building2 className="h-3 w-3" /> {c.name}</span>
                  <span className="font-medium">{c.count} spaces</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(c.count / max) * 100}%` }} />
                </div>
              </div>
            ));
          })()}
          {enriched.length === 0 && <p className="text-sm text-muted-foreground text-center py-2">No spaces published yet</p>}
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search dispatches, companies..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-72 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0 text-xs">
              <Filter className="h-3.5 w-3.5 mr-1" /> {statusFilter || "Status"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("available")}>Available</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("booked")}>Booked</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((d, i) => (
            <div key={d.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer"
              style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => setSelectedDispatch(d)}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-muted-foreground">{d.companyName}</span>
                <StatusBadge status={d.status} />
              </div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-accent" />
                  <div className="w-px h-4 bg-border/40" />
                  <div className="h-2 w-2 rounded-full bg-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold">{d.origin_city}</p>
                  <p className="text-xs font-semibold mt-1.5">{d.destination_city}</p>
                </div>
                <div className="text-right">
                  {d.price_flat && <p className="text-lg font-bold text-primary">€{Number(d.price_flat).toLocaleString()}</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{d.available_capacity_kg || 0} kg</p>
                  <p>Capacity</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{d.equipment_type || "—"}</p>
                  <p>Type</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{d.departure_date}</p>
                  <p>Departure</p>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="col-span-3 text-center py-8 text-sm text-muted-foreground">No dispatches found</p>}
        </div>
      )}

      <Sheet open={!!selectedDispatch} onOpenChange={() => setSelectedDispatch(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedDispatch && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <SheetTitle className="text-base font-display flex items-center gap-2">
                  {selectedDispatch.origin_city} → {selectedDispatch.destination_city}
                  <StatusBadge status={selectedDispatch.status} />
                </SheetTitle>
                <SheetDescription className="flex items-center gap-1.5">
                  <Building2 className="h-3 w-3" /> {selectedDispatch.companyName}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4 pb-4">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Capacity (kg)", value: `${selectedDispatch.available_capacity_kg || 0} kg` },
                    { label: "Capacity (m³)", value: `${selectedDispatch.available_capacity_cbm || 0} m³` },
                    { label: "Price", value: selectedDispatch.price_flat ? `€${Number(selectedDispatch.price_flat).toLocaleString()}` : "—" },
                    { label: "Equipment", value: selectedDispatch.equipment_type || "—" },
                    { label: "Departure", value: selectedDispatch.departure_date },
                    { label: "Arrival", value: selectedDispatch.arrival_date || "—" },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
};

/* ─── Standard Dispatch ─── */
const StandardDispatchPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [spaces, setSpaces] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase.from("free_spaces").select("*").eq("company_id", user!.id);
    setSpaces(data || []);
    setLoading(false);
  };

  const filtered = useMemo(() => {
    return spaces.filter(d => {
      const matchesSearch = !search || d.origin_city.toLowerCase().includes(search.toLowerCase()) || d.destination_city.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [spaces, search, statusFilter]);

  const totalRevenue = spaces.reduce((s, d) => s + (Number(d.price_flat) || 0), 0);

  return (
    <AppLayout title="Dispatch" subtitle="Publish & manage truck capacity">
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Send, label: "Total Slots", value: String(spaces.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Package, label: "Available", value: String(spaces.filter(d => d.status === "available").length), color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Booked", value: String(spaces.filter(d => d.status === "booked").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: `€${(totalRevenue / 1000).toFixed(1)}K`, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-1.5 rounded-lg ${bg} mb-1`}><Icon className={`h-3.5 w-3.5 ${color}`} /></div>
            <p className="text-lg font-bold">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search dispatches..." className="pl-9 bg-secondary/50 border-border/30 w-full sm:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
                <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("available")}>Available</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("booked")}>Booked</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <PublishSpaceModal />
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No spaces published yet</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((d, i) => (
            <div key={d.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] text-muted-foreground">{d.equipment_type}</span>
                <StatusBadge status={d.status} />
              </div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex flex-col items-center"><div className="h-2 w-2 rounded-full bg-accent" /><div className="w-px h-4 bg-border/40" /><div className="h-2 w-2 rounded-full bg-primary" /></div>
                <div className="flex-1"><p className="text-xs font-semibold">{d.origin_city}</p><p className="text-xs font-semibold mt-1.5">{d.destination_city}</p></div>
                <div className="text-right">{d.price_flat && <p className="text-lg font-bold text-primary">€{Number(d.price_flat).toLocaleString()}</p>}</div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{d.available_capacity_kg || 0} kg</p><p>Capacity</p></div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{d.max_pallets || 0} plt</p><p>Pallets</p></div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{d.departure_date}</p><p>Departure</p></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

/* ─── MSME Find Space ─── */
const MSMEFindSpacePage = () => {
  const { user } = useAuth();
  const [pickupSearch, setPickupSearch] = useState("");
  const [deliverySearch, setDeliverySearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<any>(null);
  const [bookingForm, setBookingForm] = useState({ cargo: "", weight: "", volume: "", pallets: "", notes: "", pickupCity: "", deliveryCity: "" });

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    const [spacesRes, profilesRes] = await Promise.all([
      supabase.from("free_spaces").select("*").eq("status", "available"),
      supabase.from("profiles").select("user_id, full_name"),
    ]);
    setSpaces(spacesRes.data || []);
    const names: Record<string, string> = {};
    (profilesRes.data || []).forEach((p: any) => { names[p.user_id] = p.full_name || "Transport Co."; });
    setCompanyNames(names);
    setLoading(false);
  };

  const matchRoute = (space: any, pickup: string, delivery: string) => {
    if (!pickup && !delivery) return { matched: true, type: "none" };
    const chain = [space.origin_city, ...(space.waypoint_cities || []), space.destination_city].map((c: string) => c.toLowerCase());
    const pIdx = pickup ? chain.findIndex(c => c.includes(pickup.toLowerCase())) : -1;
    const dIdx = delivery ? chain.findIndex(c => c.includes(delivery.toLowerCase())) : -1;
    if (pickup && delivery && pIdx >= 0 && dIdx >= 0 && pIdx <= dIdx) return { matched: true, type: pIdx === 0 && dIdx === chain.length - 1 ? "exact" : "partial" };
    if (pickup && !delivery && pIdx >= 0) return { matched: true, type: "pickup" };
    if (delivery && !pickup && dIdx >= 0) return { matched: true, type: "delivery" };
    if (pickup && (space.origin_city.toLowerCase().includes(pickup.toLowerCase()) || space.destination_city.toLowerCase().includes(pickup.toLowerCase()))) return { matched: true, type: "pickup" };
    if (delivery && (space.origin_city.toLowerCase().includes(delivery.toLowerCase()) || space.destination_city.toLowerCase().includes(delivery.toLowerCase()))) return { matched: true, type: "delivery" };
    return { matched: false, type: "none" };
  };

  const filtered = useMemo(() => {
    return spaces.map(s => ({ ...s, _match: matchRoute(s, pickupSearch, deliverySearch) }))
      .filter(s => s._match.matched)
      .sort((a, b) => {
        const order: Record<string, number> = { exact: 0, partial: 1, pickup: 2, delivery: 3, none: 4 };
        return (order[a._match.type] || 4) - (order[b._match.type] || 4);
      });
  }, [spaces, pickupSearch, deliverySearch]);

  const handleBook = async () => {
    if (!selectedSpace || !user || !bookingForm.cargo) return;
    const { error } = await supabase.from("bookings").insert({
      free_space_id: selectedSpace.id,
      business_id: user.id,
      transport_company_id: selectedSpace.company_id,
      cargo_description: bookingForm.cargo,
      weight_kg: parseFloat(bookingForm.weight) || 0,
      volume_cbm: parseFloat(bookingForm.volume) || 0,
      pallet_count: parseInt(bookingForm.pallets) || 0,
      pickup_city: bookingForm.pickupCity || selectedSpace.origin_city,
      delivery_city: bookingForm.deliveryCity || selectedSpace.destination_city,
      notes: bookingForm.notes,
      offered_price: selectedSpace.price_flat,
      currency: selectedSpace.currency || "EUR",
      status: "pending",
      booked_at: new Date().toISOString(),
    });
    if (error) toast.error("Booking failed: " + error.message);
    else { toast.success("Booking request sent!"); setBookingOpen(false); }
  };

  return (
    <AppLayout title="Find Space" subtitle="Search available truck capacity across all routes">
      {/* Search */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <Search className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold font-display">Smart Route Search</h3>
          <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">Partial routes supported</span>
        </div>
        <p className="text-[10px] text-muted-foreground mb-3">
          Enter your pickup & delivery cities — we match trucks passing through your route, even partial segments
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
            <Input placeholder="Pickup city" className="pl-9 bg-secondary/50 border-border/30 h-9" value={pickupSearch} onChange={e => setPickupSearch(e.target.value)} />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
            <Input placeholder="Delivery city" className="pl-9 bg-secondary/50 border-border/30 h-9" value={deliverySearch} onChange={e => setDeliverySearch(e.target.value)} />
          </div>
        </div>
        {(pickupSearch || deliverySearch) && (
          <p className="text-[10px] text-muted-foreground mt-2">
            {filtered.length} route{filtered.length !== 1 ? "s" : ""} matched
            {filtered.some(s => s._match.type === "partial") && <span className="text-primary font-medium ml-1">• includes partial routes!</span>}
          </p>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No available spaces found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((s, i) => {
            const routeChain = [s.origin_city, ...(s.waypoint_cities || []), s.destination_city];
            const isPartial = s._match.type === "partial";
            return (
              <div key={s.id} className={`glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in ${isPartial ? "border-primary/40 shadow-primary/10 shadow-lg" : ""}`} style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium capitalize">{s.equipment_type || "Standard"}</span>
                  {isPartial && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-bold">⚡ Partial</span>}
                  {s._match.type === "exact" && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-accent/15 text-accent font-medium">Full Route</span>}
                </div>
                {/* Route chain */}
                <div className="flex items-center gap-1 flex-wrap text-xs mb-3">
                  {routeChain.map((city: string, idx: number) => {
                    const hl = (pickupSearch && city.toLowerCase().includes(pickupSearch.toLowerCase())) || (deliverySearch && city.toLowerCase().includes(deliverySearch.toLowerCase()));
                    return (
                      <span key={idx} className="flex items-center gap-1">
                        {idx > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground/50" />}
                        <span className={hl ? "font-bold text-primary bg-primary/10 px-1 py-0.5 rounded" : idx === 0 || idx === routeChain.length - 1 ? "font-semibold" : "text-muted-foreground"}>{city}</span>
                      </span>
                    );
                  })}
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground mb-3">
                  <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{s.available_capacity_kg || 0} kg</p><p>Capacity</p></div>
                  <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{s.max_pallets || "—"} plt</p><p>Pallets</p></div>
                  <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{new Date(s.departure_date).toLocaleDateString("en", { month: "short", day: "numeric" })}</p><p>Departure</p></div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-muted-foreground">{companyNames[s.company_id] || "Transport Co."}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-bold text-primary">€{s.price_flat || "—"}</p>
                    <Button size="sm" className="gradient-primary text-primary-foreground text-[10px] h-7 px-3" onClick={() => {
                      setSelectedSpace(s);
                      setBookingForm({
                        cargo: "", weight: "", volume: "", pallets: "", notes: "",
                        pickupCity: isPartial ? pickupSearch : s.origin_city,
                        deliveryCity: isPartial ? deliverySearch : s.destination_city,
                      });
                      setBookingOpen(true);
                    }}>
                      {isPartial ? "Book Segment" : "Book"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Sheet */}
      <Sheet open={bookingOpen} onOpenChange={setBookingOpen}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          <SheetHeader className="pb-4 border-b border-border/20">
            <SheetTitle className="font-display">Book Space</SheetTitle>
            <SheetDescription>
              {selectedSpace && `${bookingForm.pickupCity || selectedSpace.origin_city} → ${bookingForm.deliveryCity || selectedSpace.destination_city}`}
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-3 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-medium mb-1 block">Pickup City</label><Input value={bookingForm.pickupCity} onChange={e => setBookingForm(p => ({ ...p, pickupCity: e.target.value }))} className="bg-secondary/30 border-border/30" /></div>
              <div><label className="text-xs font-medium mb-1 block">Delivery City</label><Input value={bookingForm.deliveryCity} onChange={e => setBookingForm(p => ({ ...p, deliveryCity: e.target.value }))} className="bg-secondary/30 border-border/30" /></div>
            </div>
            <div><label className="text-xs font-medium mb-1 block">Cargo *</label><Input placeholder="e.g. 4 pallets electronics" value={bookingForm.cargo} onChange={e => setBookingForm(p => ({ ...p, cargo: e.target.value }))} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs font-medium mb-1 block">Weight (kg)</label><Input type="number" value={bookingForm.weight} onChange={e => setBookingForm(p => ({ ...p, weight: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">Volume (m³)</label><Input type="number" value={bookingForm.volume} onChange={e => setBookingForm(p => ({ ...p, volume: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">Pallets</label><Input type="number" value={bookingForm.pallets} onChange={e => setBookingForm(p => ({ ...p, pallets: e.target.value }))} /></div>
            </div>
            <div><label className="text-xs font-medium mb-1 block">Notes</label><Input placeholder="Special requirements..." value={bookingForm.notes} onChange={e => setBookingForm(p => ({ ...p, notes: e.target.value }))} /></div>
            {selectedSpace && (
              <div className="bg-secondary/30 rounded-xl p-3 text-xs space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">Carrier</span><span className="font-medium">{companyNames[selectedSpace.company_id] || "Transport Co."}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Capacity</span><span className="font-medium">{selectedSpace.available_capacity_kg} kg</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-bold text-primary">€{selectedSpace.price_flat || "TBD"}</span></div>
              </div>
            )}
            <Button className="w-full gradient-primary text-primary-foreground" onClick={handleBook} disabled={!bookingForm.cargo}>Send Booking Request</Button>
          </div>
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
};

const DispatchPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminDispatchPage />;
  if (role === "business") return <MSMEFindSpacePage />;
  return <StandardDispatchPage />;
};

export default DispatchPage;
