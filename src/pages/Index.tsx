import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { CapacityMeter } from "@/components/CapacityMeter";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Package, Truck, Send, TrendingUp, ArrowUpRight, Clock, MapPin,
  Activity, DollarSign, BarChart3, CheckCircle2,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const revenueData = [
  { name: "Mon", revenue: 4200, shipments: 24 },
  { name: "Tue", revenue: 5800, shipments: 31 },
  { name: "Wed", revenue: 4600, shipments: 28 },
  { name: "Thu", revenue: 7200, shipments: 42 },
  { name: "Fri", revenue: 6100, shipments: 35 },
  { name: "Sat", revenue: 3400, shipments: 18 },
  { name: "Sun", revenue: 2800, shipments: 12 },
];

const capacityData = [
  { route: "AMS→BER", utilization: 87 },
  { route: "PAR→LON", utilization: 72 },
  { route: "MAD→LIS", utilization: 94 },
  { route: "ROM→MIL", utilization: 65 },
  { route: "VIE→PRA", utilization: 81 },
];

const recentActivity = [
  { id: 1, action: "Shipment #4521 delivered", route: "Amsterdam → Berlin", time: "12 min ago", status: "delivered", page: "/shipments" },
  { id: 2, action: "New dispatch published", route: "Paris → London", time: "28 min ago", status: "available", page: "/dispatch" },
  { id: 3, action: "Truck T-089 assigned", route: "Madrid → Lisbon", time: "1h ago", status: "in-transit", page: "/fleet" },
  { id: 4, action: "Booking confirmed #B-331", route: "Rome → Milan", time: "2h ago", status: "booked", page: "/dispatch" },
];

const tooltipStyle = {
  backgroundColor: "hsl(40, 25%, 93%)",
  border: "1px solid hsl(36, 20%, 82%)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "hsl(30, 10%, 15%)",
};

const Index = () => {
  const navigate = useNavigate();

  return (
    <AppLayout title="Dashboard" subtitle="Logistics overview">
      {/* Bento KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Active Shipments", value: "142", sub: "+12.5%", color: "text-primary", bg: "bg-primary/10", page: "/shipments" },
          { icon: Send, label: "Available Spaces", value: "38", sub: "+5 today", color: "text-accent", bg: "bg-accent/10", page: "/dispatch" },
          { icon: Truck, label: "On Route", value: "67", sub: "4 arriving", color: "text-warning", bg: "bg-warning/10", page: "/fleet" },
          { icon: DollarSign, label: "Revenue", value: "€34.2K", sub: "+8.3%", color: "text-primary", bg: "bg-primary/10", page: "/analytics" },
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
            <p className="text-xl font-bold font-display">{value}</p>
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
              <p className="text-[10px] text-muted-foreground">Last 7 days</p>
            </div>
            <div className="hidden sm:flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary" /> Revenue</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData}>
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
            <CapacityMeter percentage={78} label="Overall" size="lg" />
          </div>
          <div className="space-y-2">
            {capacityData.map((item) => (
              <div key={item.route} className="flex items-center justify-between cursor-pointer hover:bg-secondary/20 rounded px-1 py-0.5 transition-colors" onClick={() => toast.info(`${item.route}: ${item.utilization}%`)}>
                <span className="text-[10px] text-muted-foreground">{item.route}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000" style={{
                      width: `${item.utilization}%`,
                      backgroundColor: item.utilization > 80 ? "hsl(152, 60%, 40%)" : item.utilization > 50 ? "hsl(36, 60%, 48%)" : "hsl(38, 92%, 50%)",
                    }} />
                  </div>
                  <span className="text-[10px] font-medium w-7 text-right">{item.utilization}%</span>
                </div>
              </div>
            ))}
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
            {recentActivity.map((item) => (
              <div key={item.id} className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/20 transition-colors cursor-pointer" onClick={() => { toast.info(item.action); navigate(item.page); }}>
                <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  {item.status === "delivered" ? <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> :
                   item.status === "in-transit" ? <Truck className="h-3.5 w-3.5 text-warning" /> :
                   <Activity className="h-3.5 w-3.5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{item.action}</p>
                  <p className="text-[10px] text-muted-foreground">{item.route}</p>
                </div>
                <div className="flex flex-col items-end gap-0.5 shrink-0">
                  <StatusBadge status={item.status} />
                  <span className="text-[9px] text-muted-foreground">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "300ms" }}>
          <h3 className="text-sm font-semibold mb-3">Shipments by Route</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={capacityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" horizontal={false} />
              <XAxis type="number" stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <YAxis dataKey="route" type="category" stroke="hsl(30, 10%, 45%)" fontSize={11} width={70} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="utilization" fill="hsl(36, 60%, 48%)" radius={[0, 4, 4, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  );
};

export default Index;
