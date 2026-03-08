import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { CapacityMeter } from "@/components/CapacityMeter";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Package, Truck, Send, TrendingUp, ArrowUpRight, Clock, MapPin,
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
  { id: 5, action: "Capacity alert: low space", route: "Vienna → Prague", time: "3h ago", status: "pending", page: "/analytics" },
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

  const handleKpiClick = (page: string) => {
    navigate(page);
  };

  const handleActivityClick = (item: typeof recentActivity[0]) => {
    toast.info(item.action, { description: item.route });
    navigate(item.page);
  };

  return (
    <AppLayout title="Dashboard" subtitle="Logistics overview">
      {/* KPI Cards — clickable */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <div className="cursor-pointer" onClick={() => handleKpiClick("/shipments")}>
          <KpiCard title="Active Shipments" value={142} change="+12.5%" changeType="positive" icon={Package} accentColor="primary" delay={0} />
        </div>
        <div className="cursor-pointer" onClick={() => handleKpiClick("/dispatch")}>
          <KpiCard title="Available Spaces" value={38} change="+5 today" changeType="positive" icon={Send} accentColor="accent" delay={100} />
        </div>
        <div className="cursor-pointer" onClick={() => handleKpiClick("/fleet")}>
          <KpiCard title="Trucks On Route" value={67} change="4 arriving" changeType="neutral" icon={Truck} accentColor="warning" delay={200} />
        </div>
        <div className="cursor-pointer" onClick={() => handleKpiClick("/analytics")}>
          <KpiCard title="Weekly Revenue" value="€34.2K" change="+8.3%" changeType="positive" icon={TrendingUp} accentColor="primary" delay={300} />
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 glass rounded-xl p-4 md:p-5 animate-fade-in" style={{ animationDelay: "400ms" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold font-display">Revenue & Shipments</h3>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" /> Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" /> Shipments
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(36, 60%, 48%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(36, 60%, 48%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
              <XAxis dataKey="name" stroke="hsl(30, 10%, 45%)" fontSize={12} />
              <YAxis stroke="hsl(30, 10%, 45%)" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(36, 60%, 48%)" fill="url(#revenueGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-xl p-4 md:p-5 animate-fade-in" style={{ animationDelay: "500ms" }}>
          <h3 className="text-sm font-semibold font-display mb-4">Fleet Capacity</h3>
          <div className="flex justify-center mb-4">
            <CapacityMeter percentage={78} label="Overall Utilization" size="lg" />
          </div>
          <div className="space-y-3">
            {capacityData.map((item) => (
              <div key={item.route} className="flex items-center justify-between cursor-pointer hover:bg-secondary/20 rounded px-1 py-0.5 transition-colors" onClick={() => toast.info(`${item.route}: ${item.utilization}% utilized`)}>
                <span className="text-xs text-muted-foreground">{item.route}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${item.utilization}%`,
                        backgroundColor:
                          item.utilization > 80
                            ? "hsl(152, 60%, 40%)"
                            : item.utilization > 50
                            ? "hsl(36, 60%, 48%)"
                            : "hsl(38, 92%, 50%)",
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium w-8 text-right">{item.utilization}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-xl p-4 md:p-5 animate-fade-in" style={{ animationDelay: "600ms" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold font-display">Recent Activity</h3>
            <button className="text-xs text-primary hover:underline flex items-center gap-1" onClick={() => navigate("/shipments")}>
              View all <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-2 md:space-y-3">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 p-2 md:p-3 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer active:scale-[0.99]"
                onClick={() => handleActivityClick(item)}
              >
                <div className="mt-0.5">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs md:text-sm font-medium">{item.action}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    <span className="text-[10px] md:text-xs text-muted-foreground">{item.route}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={item.status} />
                  <span className="text-[10px] text-muted-foreground">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-xl p-4 md:p-5 animate-fade-in" style={{ animationDelay: "700ms" }}>
          <h3 className="text-sm font-semibold font-display mb-4">Shipments by Route</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={capacityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" horizontal={false} />
              <XAxis type="number" stroke="hsl(30, 10%, 45%)" fontSize={12} />
              <YAxis dataKey="route" type="category" stroke="hsl(30, 10%, 45%)" fontSize={12} width={80} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="utilization" fill="hsl(36, 60%, 48%)" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  );
};

export default Index;
