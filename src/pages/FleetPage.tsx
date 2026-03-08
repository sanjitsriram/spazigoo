import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Truck, Fuel, MapPin, Search, Filter, Gauge, Activity, Wrench,
  Building2, ShieldCheck, AlertTriangle, Eye, FileText,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { toast } from "sonner";

const AdminFleetPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [companyFilter, setCompanyFilter] = useState<string | null>(null);
  const [selectedTruck, setSelectedTruck] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [trucks, setTrucks] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const [trucksRes, profilesRes, driversRes] = await Promise.all([
      supabase.from("trucks").select("*"),
      supabase.from("profiles").select("*"),
      supabase.from("drivers").select("*"),
    ]);
    setTrucks(trucksRes.data || []);
    setProfiles(profilesRes.data || []);
    setDrivers(driversRes.data || []);
    setLoading(false);
  };

  const getCompanyName = (companyId: string) => profiles.find(p => p.user_id === companyId)?.full_name || "Unknown";
  const getDriverName = (driverId: string | null) => {
    if (!driverId) return "Unassigned";
    return drivers.find(d => d.id === driverId)?.full_name || "Unknown";
  };

  const enrichedTrucks = useMemo(() => trucks.map(t => ({
    ...t,
    companyName: getCompanyName(t.company_id),
    driverName: getDriverName(t.assigned_driver_id),
    isInsuranceExpiring: t.insurance_expiry && new Date(t.insurance_expiry) < new Date(Date.now() + 30 * 86400000),
  })), [trucks, profiles, drivers]);

  const filtered = useMemo(() => {
    return enrichedTrucks.filter(t => {
      const q = search.toLowerCase();
      const matchesSearch = !search || t.plate_number.toLowerCase().includes(q) || t.model.toLowerCase().includes(q) || t.companyName.toLowerCase().includes(q) || t.driverName.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || t.status === statusFilter;
      const matchesCompany = !companyFilter || t.companyName === companyFilter;
      return matchesSearch && matchesStatus && matchesCompany;
    });
  }, [enrichedTrucks, search, statusFilter, companyFilter]);

  const companies = [...new Set(enrichedTrucks.map(t => t.companyName))];
  const activeCnt = enrichedTrucks.filter(t => t.status === "available" || t.status === "active").length;

  return (
    <AppLayout title="Fleet Oversight" subtitle="Cross-company fleet management">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: Truck, label: "Total Vehicles", value: String(trucks.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(activeCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: Wrench, label: "Maintenance", value: String(trucks.filter(t => t.status === "maintenance").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: Building2, label: "Companies", value: String(companies.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: AlertTriangle, label: "Insurance Expiring", value: String(enrichedTrucks.filter(t => t.isInsuranceExpiring).length), color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Company Breakdown */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <h3 className="text-xs font-semibold mb-3">Fleet by Company</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {companies.map(company => {
            const compTrucks = enrichedTrucks.filter(t => t.companyName === company);
            const active = compTrucks.filter(t => t.status === "available" || t.status === "active").length;
            return (
              <div key={company} className="bg-secondary/30 rounded-lg p-3 cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => setCompanyFilter(companyFilter === company ? null : company)}>
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium truncate">{company}</span>
                </div>
                <div className="flex items-end justify-between">
                  <div><span className="text-lg font-bold">{compTrucks.length}</span><span className="text-[10px] text-muted-foreground ml-1">trucks</span></div>
                  <span className="text-[10px] text-accent font-medium">{active} active</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${compTrucks.length > 0 ? (active / compTrucks.length) * 100 : 0}%` }} />
                </div>
              </div>
            );
          })}
          {companies.length === 0 && <p className="text-sm text-muted-foreground col-span-3 text-center py-4">No trucks registered</p>}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search trucks, drivers, companies..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-72 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
            <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("maintenance")}>Maintenance</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {companyFilter && (
          <Button variant="ghost" size="sm" className="text-xs text-primary" onClick={() => setCompanyFilter(null)}>× {companyFilter}</Button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((truck, i) => (
            <div key={truck.id} className={`glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer ${truck.isInsuranceExpiring ? "border-destructive/30" : ""}`}
              style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => setSelectedTruck(truck)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${truck.status === "available" || truck.status === "active" ? "gradient-primary" : truck.status === "maintenance" ? "bg-destructive/10" : "bg-secondary"}`}>
                    <Truck className={`h-4 w-4 ${truck.status === "available" || truck.status === "active" ? "text-primary-foreground" : truck.status === "maintenance" ? "text-destructive" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{truck.plate_number}</p>
                    <p className="text-[10px] text-muted-foreground">{truck.model} · {truck.truck_type}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={truck.status} />
                  {truck.isInsuranceExpiring && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
                </div>
              </div>
              <div className="flex items-center gap-1.5 mb-2.5">
                <Building2 className="h-3 w-3 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground">{truck.companyName}</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Driver</span><span className="font-medium">{truck.driverName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Capacity</span><span className="font-medium">{truck.capacity_kg || 0} kg / {truck.capacity_cbm || 0} m³</span></div>
                {truck.mileage > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Mileage</span><span className="font-medium">{Number(truck.mileage).toLocaleString()} km</span></div>}
              </div>
              {truck.isInsuranceExpiring && (
                <div className="mt-2.5 bg-warning/10 text-warning text-[10px] font-medium rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                  <AlertTriangle className="h-3 w-3" /> Insurance expiring soon
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && <p className="col-span-3 text-center py-8 text-sm text-muted-foreground">No trucks found</p>}
        </div>
      )}

      {/* Detail Sheet */}
      <Sheet open={!!selectedTruck} onOpenChange={() => setSelectedTruck(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedTruck && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <SheetTitle className="text-base font-display flex items-center gap-2">
                  {selectedTruck.plate_number} — {selectedTruck.truck_type}
                  <StatusBadge status={selectedTruck.status} />
                </SheetTitle>
                <SheetDescription className="flex items-center gap-1.5">
                  <Building2 className="h-3 w-3" /> {selectedTruck.companyName}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4 pb-4">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Model", value: selectedTruck.model },
                    { label: "Year", value: selectedTruck.year || "—" },
                    { label: "Driver", value: selectedTruck.driverName },
                    { label: "Capacity", value: `${selectedTruck.capacity_kg || 0} kg` },
                    { label: "Mileage", value: `${Number(selectedTruck.mileage || 0).toLocaleString()} km` },
                    { label: "Fuel Type", value: selectedTruck.fuel_type || "—" },
                    { label: "Insurance", value: selectedTruck.insurance_expiry || "—" },
                    { label: "Next Service", value: selectedTruck.next_service_date || "—" },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button size="sm" className="text-xs" onClick={() => toast.info("Scheduling service...")}>
                    <Wrench className="h-3.5 w-3.5 mr-1" /> Schedule Service
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs border-border/30" onClick={() => toast.info("Generating report...")}>
                    <FileText className="h-3.5 w-3.5 mr-1" /> Vehicle Report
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

/* ─── Standard Fleet (non-admin, redirects to My Fleet for transport) ─── */
const StandardFleetPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [trucks, setTrucks] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data } = await supabase.from("trucks").select("*").eq("company_id", user.id);
      setTrucks(data || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const filtered = useMemo(() => {
    return trucks.filter(t => {
      const q = search.toLowerCase();
      const matchesSearch = !search || t.plate_number.toLowerCase().includes(q) || t.model.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [trucks, search, statusFilter]);

  return (
    <AppLayout title="Fleet" subtitle="Manage trucks and vehicles">
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Truck, label: "Total", value: String(trucks.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(trucks.filter(t => t.status === "available" || t.status === "active").length), color: "text-accent", bg: "bg-accent/10" },
          { icon: Gauge, label: "Idle", value: String(trucks.filter(t => t.status === "idle").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: Wrench, label: "Maintenance", value: String(trucks.filter(t => t.status === "maintenance").length), color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-1.5 rounded-lg ${bg} mb-1`}><Icon className={`h-3.5 w-3.5 ${color}`} /></div>
            <p className="text-lg font-bold">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search trucks..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
            <DropdownMenuItem onClick={() => setStatusFilter("maintenance")}>Maintenance</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No trucks found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((truck, i) => (
            <div key={truck.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => toast.info(`${truck.plate_number} — ${truck.truck_type}`, { description: `${truck.model} · ${truck.capacity_kg || 0}kg` })}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${truck.status === "available" ? "gradient-primary" : truck.status === "maintenance" ? "bg-destructive/10" : "bg-secondary"}`}>
                    <Truck className={`h-4 w-4 ${truck.status === "available" ? "text-primary-foreground" : truck.status === "maintenance" ? "text-destructive" : "text-muted-foreground"}`} />
                  </div>
                  <div><p className="text-sm font-bold">{truck.plate_number}</p><p className="text-[10px] text-muted-foreground">{truck.truck_type}</p></div>
                </div>
                <StatusBadge status={truck.status} />
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Model</span><span className="font-medium">{truck.model}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Capacity</span><span className="font-medium">{truck.capacity_kg || 0} kg</span></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

const FleetPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminFleetPage />;
  return <StandardFleetPage />;
};

export default FleetPage;
