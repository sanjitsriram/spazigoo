import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { CapacityMeter } from "@/components/CapacityMeter";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  BarChart3, TrendingUp, Truck, Clock, DollarSign, Package,
  ArrowUpRight, ArrowDownRight, Users, Activity, ShieldCheck,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
} from "recharts";

const tooltipStyle = {
  backgroundColor: "hsl(40, 25%, 93%)",
  border: "1px solid hsl(36, 20%, 82%)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "hsl(30, 10%, 15%)",
};

const COLORS = ["hsl(36, 60%, 48%)", "hsl(30, 55%, 42%)", "hsl(152, 60%, 40%)", "hsl(38, 92%, 50%)", "hsl(30, 10%, 65%)"];

/* ─── Admin Analytics ─── */
const AdminAnalyticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({ totalRevenue: 0, totalUsers: 0, totalShipments: 0, deliveredCount: 0, loads: [], profiles: [], trucks: [], bookings: [] });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    const [loadsRes, profilesRes, trucksRes, bookingsRes, rolesRes] = await Promise.all([
      supabase.from("loads").select("*"),
      supabase.from("profiles").select("*"),
      supabase.from("trucks").select("*"),
      supabase.from("bookings").select("*"),
      supabase.from("user_roles").select("*"),
    ]);
    const loads = loadsRes.data || [];
    const profiles = profilesRes.data || [];
    const trucks = trucksRes.data || [];
    const bookings = bookingsRes.data || [];
    const roles = rolesRes.data || [];
    const totalRevenue = loads.reduce((s, l) => s + (Number(l.rate) || 0), 0);
    const deliveredCount = loads.filter(l => l.status === "delivered").length;
    setData({ totalRevenue, totalUsers: profiles.length, totalShipments: loads.length, deliveredCount, loads, profiles, trucks, bookings, roles });
    setLoading(false);
  };

  const revenueByCompany = useMemo(() => {
    const map: Record<string, { name: string; value: number }> = {};
    data.loads.forEach((l: any) => {
      const profile = data.profiles.find((p: any) => p.user_id === l.company_id);
      const name = profile?.full_name || "Unknown";
      if (!map[l.company_id]) map[l.company_id] = { name, value: 0 };
      map[l.company_id].value += Number(l.rate) || 0;
    });
    return Object.values(map).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [data]);

  const shipmentsByMonth = useMemo(() => {
    const months: Record<string, { delivered: number; transit: number; pending: number }> = {};
    data.loads.forEach((l: any) => {
      const m = new Date(l.created_at).toLocaleString("en", { month: "short" });
      if (!months[m]) months[m] = { delivered: 0, transit: 0, pending: 0 };
      if (l.status === "delivered") months[m].delivered++;
      else if (l.status === "in_transit" || l.status === "picked_up") months[m].transit++;
      else months[m].pending++;
    });
    return Object.entries(months).map(([month, v]) => ({ month, ...v }));
  }, [data]);

  const fleetUtil = useMemo(() => {
    if (data.trucks.length === 0) return 0;
    const active = data.trucks.filter((t: any) => t.status === "available" || t.status === "active").length;
    return Math.round((active / data.trucks.length) * 100);
  }, [data]);

  const pieTotalRevenue = revenueByCompany.reduce((s, c) => s + c.value, 0);

  return (
    <AppLayout title="Platform Analytics" subtitle="Global performance insights">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: DollarSign, label: "Total Revenue", value: `€${(data.totalRevenue / 1000).toFixed(1)}K`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Users, label: "Total Users", value: String(data.totalUsers), color: "text-accent", bg: "bg-accent/10" },
          { icon: Package, label: "Shipments", value: String(data.totalShipments), color: "text-warning", bg: "bg-warning/10" },
          { icon: Truck, label: "Fleet Utilization", value: `${fleetUtil}%`, color: "text-primary", bg: "bg-primary/10" },
          { icon: ShieldCheck, label: "Delivered", value: String(data.deliveredCount), color: "text-accent", bg: "bg-accent/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2 glass rounded-2xl p-4 animate-fade-in">
          <h3 className="text-sm font-semibold mb-3">Shipments Overview</h3>
          {shipmentsByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={shipmentsByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
                <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={11} />
                <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="delivered" fill="hsl(152, 60%, 40%)" radius={[2, 2, 0, 0]} stackId="a" />
                <Bar dataKey="transit" fill="hsl(36, 60%, 48%)" radius={[2, 2, 0, 0]} stackId="a" />
                <Bar dataKey="pending" fill="hsl(38, 92%, 50%)" radius={[2, 2, 0, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-sm text-muted-foreground">No shipment data yet</div>
          )}
          <div className="flex gap-4 mt-2 justify-center">
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-accent" /> Delivered</span>
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-primary" /> In Transit</span>
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-warning" /> Pending</span>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "80ms" }}>
          <h3 className="text-sm font-semibold mb-3">Revenue by Company</h3>
          {revenueByCompany.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={revenueByCompany} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {revenueByCompany.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`€${v.toLocaleString()}`, "Revenue"]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {revenueByCompany.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      {item.name}
                    </span>
                    <span className="font-medium">€{(item.value / 1000).toFixed(1)}K</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[160px] text-sm text-muted-foreground">No revenue data</div>
          )}
        </div>
      </div>

      {/* Platform Metrics */}
      <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold">Platform Metrics</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Trucks", value: String(data.trucks.length) },
            { label: "Total Bookings", value: String(data.bookings.length) },
            { label: "Fleet Utilization", value: `${fleetUtil}%` },
            { label: "Delivery Rate", value: data.totalShipments > 0 ? `${Math.round((data.deliveredCount / data.totalShipments) * 100)}%` : "0%" },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold font-display">{loading ? "—" : value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

/* ─── Standard Analytics (non-admin) ─── */
const StandardAnalyticsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loads, setLoads] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    const [loadsRes, trucksRes] = await Promise.all([
      supabase.from("loads").select("*").eq("company_id", user!.id),
      supabase.from("trucks").select("*").eq("company_id", user!.id),
    ]);
    setLoads(loadsRes.data || []);
    setTrucks(trucksRes.data || []);
    setLoading(false);
  };

  const totalRevenue = loads.reduce((s, l) => s + (Number(l.rate) || 0), 0);
  const deliveredCount = loads.filter(l => l.status === "delivered").length;
  const fleetUtil = trucks.length > 0 ? Math.round((trucks.filter(t => t.status !== "maintenance").length / trucks.length) * 100) : 0;

  const routeBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    loads.forEach(l => {
      const key = `${(l.pickup_city || "").slice(0, 3).toUpperCase()}→${(l.delivery_city || "").slice(0, 3).toUpperCase()}`;
      if (key.length > 3) map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [loads]);

  const monthlyData = useMemo(() => {
    const months: Record<string, { shipments: number; revenue: number }> = {};
    loads.forEach(l => {
      const m = new Date(l.created_at).toLocaleString("en", { month: "short" });
      if (!months[m]) months[m] = { shipments: 0, revenue: 0 };
      months[m].shipments++;
      months[m].revenue += Number(l.rate) || 0;
    });
    return Object.entries(months).map(([month, v]) => ({ month, ...v }));
  }, [loads]);

  return (
    <AppLayout title="Analytics" subtitle="Performance insights">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Shipments", value: String(loads.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Revenue", value: `€${(totalRevenue / 1000).toFixed(1)}K`, color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Utilization", value: `${fleetUtil}%`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Clock, label: "Delivered", value: String(deliveredCount), color: "text-warning", bg: "bg-warning/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-2`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-xl font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2 glass rounded-2xl p-4 animate-fade-in">
          <h3 className="text-sm font-semibold mb-3">Revenue Trend</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
                <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={11} />
                <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(152, 60%, 40%)" fill="url(#revGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-sm text-muted-foreground">No data yet</div>
          )}
        </div>
        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <h3 className="text-sm font-semibold mb-3">Routes Breakdown</h3>
          {routeBreakdown.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={routeBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {routeBreakdown.map((_, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {routeBreakdown.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />{item.name}</span>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[160px] text-sm text-muted-foreground">No routes yet</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "200ms" }}>
          <h3 className="text-sm font-semibold mb-4">Capacity by Route</h3>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 justify-items-center">
            {routeBreakdown.slice(0, 5).map(r => (
              <CapacityMeter key={r.name} percentage={Math.min(100, r.value * 10)} label={r.name} size="sm" />
            ))}
            {routeBreakdown.length === 0 && <p className="col-span-5 text-sm text-muted-foreground text-center py-4">No data</p>}
          </div>
        </div>
        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "300ms" }}>
          <h3 className="text-sm font-semibold mb-3">Monthly Shipments</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
                <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={11} />
                <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="shipments" fill="hsl(36, 60%, 48%)" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-sm text-muted-foreground">No data</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

const AnalyticsPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminAnalyticsPage />;
  return <StandardAnalyticsPage />;
};

export default AnalyticsPage;
