import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Users, Truck, Package, BarChart3, Shield, AlertTriangle,
  TrendingUp, CheckCircle2, Clock, Activity, Globe,
  UserCheck, UserX, DollarSign, ChevronRight, Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CompanyDetailSheet, type CompanyData } from "@/components/admin/CompanyDetailSheet";

const roleColors: Record<string, string> = {
  transport_company: "bg-primary/10 text-primary",
  business: "bg-accent/10 text-accent",
  driver: "bg-warning/10 text-warning",
  admin: "bg-destructive/10 text-destructive",
};

const AdminDashboard = () => {
  const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalTrucks: 0, totalLoads: 0, totalRevenue: 0, totalBookings: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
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
      if (profilesRes.error || rolesRes.error) {
        toast.error("Failed to load user data. Please refresh.");
      }

    const profiles = profilesRes.data || [];
    const roles = rolesRes.data || [];
    const trucks = trucksRes.data || [];
    const loads = loadsRes.data || [];
    const drivers = driversRes.data || [];
    const bookings = bookingsRes.data || [];
    const spaces = spacesRes.data || [];

    // Merge profiles with roles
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
        rating: 4.5,
        onTimeRate: 90,
        fleetHealth: userTrucks.length > 0 ? Math.round((userTrucks.filter(t => t.status !== "maintenance").length / userTrucks.length) * 100) : 0,
        avgDeliveryTime: "—",
        disputeCount: 0,
        topRoutes: userLoads.slice(0, 3).map(l => ({ from: l.pickup_city, to: l.delivery_city, count: 1 })),
        recentDrivers: userDrivers.slice(0, 3).map(d => ({ name: d.full_name, status: d.status, trips: 0 })),
        totalSpaces: userSpaces.length,
        totalBookings: userBookings.length,
      };
    }).filter(u => u.role !== "admin");

    const totalRevenue = loads.reduce((s, l) => s + (Number(l.rate) || 0), 0);

    setUsers(merged);
    setStats({
      totalUsers: profiles.length,
      totalTrucks: trucks.length,
      totalLoads: loads.length,
      totalRevenue,
      totalBookings: bookings.length,
    });
    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyClick = (u: any) => {
    setSelectedCompany(u as CompanyData);
    setSheetOpen(true);
  };

  return (
    <AppLayout title="Admin Panel" subtitle="Platform management & analytics">
      {/* Hero Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total Users", value: String(stats.totalUsers), sub: `${users.filter(u => u.role === "transport_company").length} companies`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Truck, label: "Total Trucks", value: String(stats.totalTrucks), sub: "across all companies", color: "text-accent", bg: "bg-accent/10" },
          { icon: Package, label: "Total Loads", value: String(stats.totalLoads), sub: `${stats.totalBookings} bookings`, color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: `€${(stats.totalRevenue / 1000).toFixed(1)}K`, sub: "total load value", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, sub, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 flex flex-col items-center justify-center text-center animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`p-2.5 rounded-lg ${bg} mb-2`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <p className="text-xl font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <p className={`text-[10px] font-medium ${color}`}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="glass rounded-2xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: UserCheck, label: "Verify Users", color: "text-accent", bg: "bg-accent/10" },
            { icon: AlertTriangle, label: "Disputes", color: "text-destructive", bg: "bg-destructive/10" },
            { icon: BarChart3, label: "Reports", color: "text-primary", bg: "bg-primary/10" },
            { icon: Globe, label: "Settings", color: "text-warning", bg: "bg-warning/10" },
          ].map(({ icon: Icon, label, color, bg }) => (
            <button key={label} className="glass-subtle rounded-xl p-3 flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all group" onClick={() => toast.info(`${label} coming soon`)}>
              <div className={`p-2 rounded-lg ${bg}`}>
                <Icon className={`h-4 w-4 ${color} group-hover:scale-110 transition-transform`} />
              </div>
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* User Management */}
      <div className="glass rounded-2xl overflow-hidden animate-fade-in">
        <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Companies & Users</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{users.length} users</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-sm text-muted-foreground">No users registered yet</div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/20">
                    <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">User</th>
                    <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Role</th>
                    <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Loads</th>
                    <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Fleet</th>
                    <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Status</th>
                    <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-border/10 hover:bg-secondary/20 transition-colors cursor-pointer" onClick={() => handleCompanyClick(u)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                            {u.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-medium">{u.name}</p>
                            <p className="text-[10px] text-muted-foreground">{u.joined}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${roleColors[u.role] || "bg-secondary text-muted-foreground"}`}>
                          {u.role.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs">
                          <span className="font-bold">{u.totalOrders}</span>
                          <span className="text-muted-foreground ml-1 text-[10px]">({u.activeOrders} active)</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-[10px]">
                          {u.totalTrucks > 0 ? (
                            <>
                              <span className="flex items-center gap-0.5"><Truck className="h-3 w-3 text-muted-foreground" /> {u.activeTrucks}/{u.totalTrucks}</span>
                              <span className="flex items-center gap-0.5"><Users className="h-3 w-3 text-muted-foreground" /> {u.activeDrivers}/{u.totalDrivers}</span>
                            </>
                          ) : <span className="text-muted-foreground">—</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="ghost" className="text-[10px] h-6 text-primary gap-1" onClick={(e) => { e.stopPropagation(); handleCompanyClick(u); }}>
                          <Eye className="h-3 w-3" /> Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-border/10">
              {users.map((u) => (
                <div key={u.id} className="px-4 py-3 flex items-center gap-3 cursor-pointer active:bg-secondary/20 transition-colors" onClick={() => handleCompanyClick(u)}>
                  <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0">
                    {u.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{u.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium capitalize ${roleColors[u.role] || "bg-secondary text-muted-foreground"}`}>
                        {u.role.replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                      <span>{u.totalOrders} loads</span>
                      {u.totalTrucks > 0 && <span>{u.totalTrucks} trucks</span>}
                      {u.totalDrivers > 0 && <span>{u.totalDrivers} drivers</span>}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <CompanyDetailSheet company={selectedCompany} open={sheetOpen} onOpenChange={setSheetOpen} />
    </AppLayout>
  );
};

export default AdminDashboard;
