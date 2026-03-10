import { useState, useMemo, useEffect, useCallback } from "react";
import { AddUserModal } from "@/components/admin/AddUserModal";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Star, Phone, Search, Filter, Users, Activity,
  ShieldCheck, ShieldAlert, UserCheck, Building2, Truck,
  MoreVertical, Ban, CheckCircle2, Eye, TrendingUp, Mail,
  Package, DollarSign,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { CompanyDetailSheet, type CompanyData } from "@/components/admin/CompanyDetailSheet";

const roleColors: Record<string, string> = {
  transport_company: "bg-primary/10 text-primary",
  business: "bg-accent/10 text-accent",
  driver: "bg-warning/10 text-warning",
  admin: "bg-destructive/10 text-destructive",
};

const roleIcons: Record<string, any> = {
  transport_company: Building2,
  business: Truck,
  driver: Users,
  admin: ShieldCheck,
};

/* ─── Admin Users Page ─── */
const AdminUsersPage = () => {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const [profilesRes, rolesRes, trucksRes, loadsRes, driversRes, bookingsRes, spacesRes] = await Promise.all([
        supabase.from("profiles").select("*"),
        supabase.from("user_roles").select("*"),
        supabase.from("trucks").select("*"),
        supabase.from("loads").select("*"),
        supabase.from("drivers").select("*"),
        supabase.from("bookings").select("*"),
        supabase.from("free_spaces").select("*"),
      ]);

      const profiles = profilesRes.data || [];
      const roles = rolesRes.data || [];
      const trucks = trucksRes.data || [];
      const loads = loadsRes.data || [];
      const drivers = driversRes.data || [];
      const bookings = bookingsRes.data || [];
      const spaces = spacesRes.data || [];

      const merged = profiles.map(p => {
        const userRole = roles.find(r => r.user_id === p.user_id);
        const userTrucks = trucks.filter(t => t.company_id === p.user_id);
        const userDrivers = drivers.filter(d => d.company_id === p.user_id);
        const userLoads = loads.filter(l => l.company_id === p.user_id);
        const userBookings = bookings.filter(b => b.business_id === p.user_id || b.transport_company_id === p.user_id);
        const userSpaces = spaces.filter(s => s.company_id === p.user_id);
        const revenue = userLoads.reduce((sum, l) => sum + (Number(l.rate) || 0), 0);

        return {
          id: p.user_id,
          name: p.full_name || p.email || "Unknown",
          email: p.email || "",
          role: userRole?.role || "unknown",
          status: "active",
          joined: new Date(p.created_at).toLocaleDateString(),
          totalOrders: userLoads.length,
          completedOrders: userLoads.filter(l => l.status === "delivered").length,
          activeOrders: userLoads.filter(l => !["delivered", "invoiced", "draft"].includes(l.status)).length,
          cancelledOrders: 0,
          totalDrivers: userDrivers.length,
          activeDrivers: userDrivers.filter(d => d.status === "active").length,
          totalTrucks: userTrucks.length,
          activeTrucks: userTrucks.filter(t => t.status === "available" || t.status === "active").length,
          revenue: `€${(revenue / 1000).toFixed(1)}K`,
          rating: 0,
          onTimeRate: 0,
          fleetHealth: userTrucks.length > 0 ? Math.round((userTrucks.filter(t => t.status !== "maintenance").length / userTrucks.length) * 100) : 0,
          avgDeliveryTime: "—",
          disputeCount: 0,
          topRoutes: userLoads.slice(0, 3).map(l => ({ from: l.pickup_city, to: l.delivery_city, count: 1 })),
          recentDrivers: userDrivers.slice(0, 3).map(d => ({ name: d.full_name, status: d.status, trips: 0 })),
          totalSpaces: userSpaces.length,
          totalBookings: userBookings.length,
        };
      }).filter(u => u.role !== "admin");

      setUsers(merged);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const filtered = useMemo(() => {
    return users.filter(u => {
      const q = search.toLowerCase();
      const matchesSearch = !search || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesRole = !roleFilter || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const stats = useMemo(() => ({
    total: users.length,
    transportCos: users.filter(u => u.role === "transport_company").length,
    businesses: users.filter(u => u.role === "business").length,
    drivers: users.filter(u => u.role === "driver").length,
  }), [users]);

  const handleCompanyClick = (u: any) => {
    setSelectedCompany(u as CompanyData);
    setSheetOpen(true);
  };

  return (
    <AppLayout title="User Management" subtitle="Platform users & companies">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total Users", value: stats.total, color: "text-primary", bg: "bg-primary/10" },
          { icon: Building2, label: "Transport Co.", value: stats.transportCos, color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Businesses", value: stats.businesses, color: "text-warning", bg: "bg-warning/10" },
          { icon: UserCheck, label: "Drivers", value: stats.drivers, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loadingUsers ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground text-xs">
                <Filter className="h-3.5 w-3.5 mr-1" /> {roleFilter ? roleFilter.replace("_", " ") : "Role"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setRoleFilter(null)}>All Roles</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("transport_company")}>Transport Company</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("business")}>Business</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("driver")}>Driver</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="text-xs" onClick={() => setAddUserOpen(true)}>+ Add Company</Button>
        </div>
      </div>

      {loadingUsers ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No users found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((user, i) => {
            const RoleIcon = roleIcons[user.role] || Users;
            return (
              <div key={user.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 40}ms` }}
                onClick={() => handleCompanyClick(user)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                      {user.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">{user.name}</h3>
                      <p className="text-[10px] text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize flex items-center gap-1 ${roleColors[user.role] || "bg-secondary text-muted-foreground"}`}>
                    <RoleIcon className="h-2.5 w-2.5" />
                    {user.role.replace("_", " ")}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div className="bg-secondary/30 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{user.totalOrders}</p>
                    <p className="text-muted-foreground">Orders</p>
                  </div>
                  <div className="bg-secondary/30 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{user.revenue}</p>
                    <p className="text-muted-foreground">Revenue</p>
                  </div>
                  <div className="bg-secondary/30 rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{user.totalTrucks}</p>
                    <p className="text-muted-foreground">Trucks</p>
                  </div>
                </div>
                {(user.totalDrivers > 0 || user.totalTrucks > 0) && (
                  <div className="flex items-center gap-3 mt-2.5 pt-2.5 border-t border-border/20 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {user.totalDrivers} drivers</span>
                    <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> {user.totalTrucks} trucks</span>
                  </div>
                )}
                <div className="mt-2 text-[9px] text-muted-foreground text-right">Joined {user.joined}</div>
              </div>
            );
          })}
        </div>
      )}

      <CompanyDetailSheet company={selectedCompany} open={sheetOpen} onOpenChange={setSheetOpen} />
      <AddUserModal open={addUserOpen} onOpenChange={setAddUserOpen} onSuccess={() => fetchUsers()} />
    </AppLayout>
  );
};

/* ─── Standard Drivers Page (non-admin) ─── */
const StandardDriversPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loads, setLoads] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const [driversRes, loadsRes] = await Promise.all([
        supabase.from("drivers").select("*").eq("company_id", user.id),
        supabase.from("loads").select("*").eq("company_id", user.id).not("driver_id", "is", null),
      ]);
      setDrivers(driversRes.data || []);
      setLoads(loadsRes.data || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const getDriverLoads = (driverId: string) => loads.filter(l => l.driver_id === driverId);
  const getActiveLoads = (driverId: string) => getDriverLoads(driverId).filter(l => ["assigned", "picked_up", "in_transit"].includes(l.status));

  const filtered = useMemo(() => {
    return drivers.filter(d => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.full_name.toLowerCase().includes(q) || (d.phone || "").toLowerCase().includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [drivers, search, statusFilter]);

  const activeCnt = drivers.filter(d => d.status === "active").length;

  return (
    <AppLayout title="Drivers" subtitle="Driver profiles and assignments">
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total", value: String(drivers.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(activeCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: UserCheck, label: "Inactive", value: String(drivers.filter(d => d.status === "inactive").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: Star, label: "ADR Certified", value: String(drivers.filter(d => d.adr_certified).length), color: "text-primary", bg: "bg-primary/10" },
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
          <Input placeholder="Search drivers..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
            <DropdownMenuItem onClick={() => setStatusFilter("inactive")}>Inactive</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No drivers found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((driver, i) => {
            const driverActiveLoads = getActiveLoads(driver.id);
            const driverAllLoads = getDriverLoads(driver.id);
            return (
            <div key={driver.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {driver.full_name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold truncate">{driver.full_name}</h3>
                  <p className="text-[10px] text-muted-foreground">{driver.phone || "No phone"}</p>
                </div>
                <StatusBadge status={driver.status} />
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <p className="font-bold">{driver.license_type || "—"}</p>
                  <p className="text-muted-foreground">License</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <p className="font-bold">{driver.adr_certified ? "✓" : "—"}</p>
                  <p className="text-muted-foreground">ADR</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <p className="font-bold">{driver.email ? "✓" : "—"}</p>
                  <p className="text-muted-foreground">Email</p>
                </div>
              </div>
              {/* Assigned Loads Section */}
              {driverAllLoads.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                      <Package className="h-3 w-3" /> Assigned Loads
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {driverActiveLoads.length} active / {driverAllLoads.length} total
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {driverActiveLoads.slice(0, 3).map(l => (
                      <div key={l.id} className="flex items-center justify-between bg-secondary/30 rounded-lg px-2.5 py-1.5 text-[10px]">
                        <span className="font-bold">{l.load_number}</span>
                        <span className="text-muted-foreground truncate mx-2 flex-1">{l.pickup_city} → {l.delivery_city}</span>
                        <StatusBadge status={l.status} />
                      </div>
                    ))}
                    {driverActiveLoads.length > 3 && (
                      <p className="text-[9px] text-muted-foreground text-center">+{driverActiveLoads.length - 3} more</p>
                    )}
                  </div>
                </div>
              )}
              {driverAllLoads.length === 0 && (
                <div className="mt-3 pt-3 border-t border-border/20">
                  <p className="text-[10px] text-muted-foreground text-center flex items-center justify-center gap-1">
                    <Package className="h-3 w-3" /> No loads assigned
                  </p>
                </div>
              )}
              {driver.phone && (
                <Button variant="ghost" size="sm" className="w-full mt-2 text-xs text-primary" onClick={() => toast.info(`Calling ${driver.full_name}...`)}>
                  <Phone className="h-3.5 w-3.5 mr-1" /> Call Driver
                </Button>
              )}
            </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
};

const DriversPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminUsersPage />;
  return <StandardDriversPage />;
};

export default DriversPage;
