import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { CapacityMeter } from "@/components/CapacityMeter";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Package, Truck, Send, TrendingUp, ArrowUpRight, Clock, MapPin,
  Activity, DollarSign, BarChart3, CheckCircle2,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const tooltipStyle = {
  backgroundColor: "hsl(40, 25%, 93%)",
  border: "1px solid hsl(36, 20%, 82%)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "hsl(30, 10%, 15%)",
};

const Index = () => {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ activeLoads: 0, availableSpaces: 0, onRoute: 0, revenue: 0 });
  const [recentLoads, setRecentLoads] = useState<any[]>([]);
  const [routeData, setRouteData] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    fetchDashboardData();
  }, [user, role]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const isAdmin = role === "admin";
      const companyFilter = !isAdmin && user ? { column: "company_id", value: user.id } : null;

      // Parallel fetches
      const [loadsRes, spacesRes, trucksRes, bookingsRes] = await Promise.all([
        isAdmin
          ? supabase.from("loads").select("*")
          : supabase.from("loads").select("*").eq("company_id", user!.id),
        isAdmin
          ? supabase.from("free_spaces").select("*")
          : supabase.from("free_spaces").select("*").eq("status", "available"),
        isAdmin
          ? supabase.from("trucks").select("*")
          : supabase.from("trucks").select("*").eq("company_id", user!.id),
        isAdmin
          ? supabase.from("bookings").select("*")
          : supabase.from("bookings").select("*"),
      ]);

      const loads = loadsRes.data || [];
      const spaces = spacesRes.data || [];
      const trucks = trucksRes.data || [];
      const bookings = bookingsRes.data || [];

      const activeLoads = loads.filter(l => !["delivered", "invoiced", "draft"].includes(l.status)).length;
      const onRoute = loads.filter(l => l.status === "in_transit" || l.status === "picked_up").length;
      const totalRevenue = loads.reduce((s, l) => s + (Number(l.rate) || 0), 0);

      setStats({
        activeLoads,
        availableSpaces: spaces.filter(s => s.status === "available").length,
        onRoute,
        revenue: totalRevenue,
      });

      // Recent loads for activity feed
      const sorted = [...loads].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()).slice(0, 5);
      setRecentLoads(sorted);

      // Route data: group loads by route
      const routeMap: Record<string, number> = {};
      loads.forEach(l => {
        const key = `${(l.pickup_city || "").slice(0, 3).toUpperCase()}→${(l.delivery_city || "").slice(0, 3).toUpperCase()}`;
        if (key.length > 3) routeMap[key] = (routeMap[key] || 0) + 1;
      });
      const routeArr = Object.entries(routeMap)
        .map(([route, count]) => ({ route, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
      setRouteData(routeArr);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Build weekly revenue from loads (group by day of week)
  const weeklyRevenue = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayData: Record<string, { revenue: number; shipments: number }> = {};
    days.forEach(d => { dayData[d] = { revenue: 0, shipments: 0 }; });
    recentLoads.forEach(l => {
      const day = days[new Date(l.created_at).getDay()];
      dayData[day].revenue += Number(l.rate) || 0;
      dayData[day].shipments += 1;
    });
    return days.filter(d => d !== "Sun" && d !== "Sat").concat(["Sat", "Sun"]).map(d => ({ name: d, revenue: dayData[d].revenue, shipments: dayData[d].shipments }));
  }, [recentLoads]);

  const overallCapacity = useMemo(() => {
    if (routeData.length === 0) return 0;
    return Math.min(100, Math.round((stats.activeLoads / Math.max(stats.activeLoads + stats.availableSpaces, 1)) * 100));
  }, [stats]);

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <AppLayout title="Dashboard" subtitle="Logistics overview">
      {/* Bento KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Active Shipments", value: String(stats.activeLoads), sub: "across all loads", color: "text-primary", bg: "bg-primary/10", page: "/shipments" },
          { icon: Send, label: "Available Spaces", value: String(stats.availableSpaces), sub: "open listings", color: "text-accent", bg: "bg-accent/10", page: "/dispatch" },
          { icon: Truck, label: "On Route", value: String(stats.onRoute), sub: "in transit", color: "text-warning", bg: "bg-warning/10", page: "/fleet" },
          { icon: DollarSign, label: "Revenue", value: `€${(stats.revenue / 1000).toFixed(1)}K`, sub: "total load value", color: "text-primary", bg: "bg-primary/10", page: "/analytics" },
        ].map(({ icon: Icon, label, value, sub, color, bg, page }, i) => (
          <div
            key={label}
            className="glass rounded-xl p-4 flex flex-col items-center justify-center text-center animate-fade-in cursor-pointer hover:border-primary/20 transition-all group"
            style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => navigate(page)}
          >
            <div className={`p-2.5 rounded-lg ${bg} mb-2`}>
              <Icon className={`h-5 w-5 ${color} group-hover:scale-110 transition-transform`} />
            </div>
            <p className="text-xl font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <p className={`text-[9px] font-medium ${color}`}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Revenue Chart + Capacity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2 glass rounded-2xl p-4 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold">Revenue Trend</h3>
              <p className="text-[10px] text-muted-foreground">Based on load values</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyRevenue}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(36, 60%, 48%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(36, 60%, 48%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
              <XAxis dataKey="name" stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(36, 60%, 48%)" fill="url(#revenueGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <h3 className="text-sm font-semibold mb-3">Fleet Capacity</h3>
          <div className="flex justify-center mb-3">
            <CapacityMeter percentage={overallCapacity} label="Overall" size="lg" />
          </div>
          <div className="space-y-2">
            {routeData.map((item) => (
              <div key={item.route} className="flex items-center justify-between cursor-pointer hover:bg-secondary/20 rounded px-1 py-0.5 transition-colors" onClick={() => toast.info(`${item.route}: ${item.count} loads`)}>
                <span className="text-[10px] text-muted-foreground">{item.route}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000 bg-primary" style={{
                      width: `${Math.min(100, (item.count / Math.max(...routeData.map(r => r.count), 1)) * 100)}%`,
                    }} />
                  </div>
                  <span className="text-[10px] font-medium w-7 text-right">{item.count}</span>
                </div>
              </div>
            ))}
            {routeData.length === 0 && <p className="text-[10px] text-muted-foreground text-center py-4">No routes yet</p>}
          </div>
        </div>
      </div>

      {/* Activity + Shipments Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl overflow-hidden animate-fade-in" style={{ animationDelay: "200ms" }}>
          <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Activity</h3>
            <button className="text-[10px] text-primary hover:underline flex items-center gap-0.5" onClick={() => navigate("/shipments")}>
              View all <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y divide-border/10">
            {recentLoads.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">No recent activity</div>
            )}
            {recentLoads.map((item) => (
              <div key={item.id} className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/20 transition-colors cursor-pointer" onClick={() => navigate("/shipments")}>
                <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  {item.status === "delivered" ? <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> :
                   item.status === "in_transit" ? <Truck className="h-3.5 w-3.5 text-warning" /> :
                   <Activity className="h-3.5 w-3.5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{item.load_number} — {item.cargo_description}</p>
                  <p className="text-[10px] text-muted-foreground">{item.pickup_city} → {item.delivery_city}</p>
                </div>
                <div className="flex flex-col items-end gap-0.5 shrink-0">
                  <StatusBadge status={item.status} />
                  <span className="text-[9px] text-muted-foreground">{getTimeAgo(item.updated_at)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "300ms" }}>
          <h3 className="text-sm font-semibold mb-3">Loads by Route</h3>
          {routeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={routeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" horizontal={false} />
                <XAxis type="number" stroke="hsl(30, 10%, 45%)" fontSize={11} />
                <YAxis dataKey="route" type="category" stroke="hsl(30, 10%, 45%)" fontSize={11} width={70} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="hsl(36, 60%, 48%)" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[240px] text-sm text-muted-foreground">No load data yet</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Index;
