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

const DispatchPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminDispatchPage />;
  return <StandardDispatchPage />;
};

export default DispatchPage;
