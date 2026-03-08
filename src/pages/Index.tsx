import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { CapacityMeter } from "@/components/CapacityMeter";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Package,
  Truck,
  Send,
  TrendingUp,
  ArrowUpRight,
  Clock,
  MapPin,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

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
  { id: 1, action: "Shipment #4521 delivered", route: "Amsterdam → Berlin", time: "12 min ago", status: "delivered" },
  { id: 2, action: "New dispatch published", route: "Paris → London", time: "28 min ago", status: "available" },
  { id: 3, action: "Truck T-089 assigned", route: "Madrid → Lisbon", time: "1h ago", status: "in-transit" },
  { id: 4, action: "Booking confirmed #B-331", route: "Rome → Milan", time: "2h ago", status: "booked" },
  { id: 5, action: "Capacity alert: low space", route: "Vienna → Prague", time: "3h ago", status: "pending" },
];

const Index = () => {
  return (
    <AppLayout title="Dashboard" subtitle="Logistics overview">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          title="Active Shipments"
          value={142}
          change="+12.5%"
          changeType="positive"
          icon={Package}
          accentColor="primary"
          delay={0}
        />
        <KpiCard
          title="Available Spaces"
          value={38}
          change="+5 today"
          changeType="positive"
          icon={Send}
          accentColor="accent"
          delay={100}
        />
        <KpiCard
          title="Trucks On Route"
          value={67}
          change="4 arriving"
          changeType="neutral"
          icon={Truck}
          accentColor="warning"
          delay={200}
        />
        <KpiCard
          title="Weekly Revenue"
          value="€34.2K"
          change="+8.3%"
          changeType="positive"
          icon={TrendingUp}
          accentColor="primary"
          delay={300}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 glass rounded-xl p-5 animate-fade-in" style={{ animationDelay: "400ms" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold font-display">Revenue & Shipments</h3>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" /> Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" /> Shipments
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(217, 91%, 53%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(217, 91%, 53%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 14%)" />
              <XAxis dataKey="name" stroke="hsl(215, 20%, 55%)" fontSize={12} />
              <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222, 47%, 7%)",
                  border: "1px solid hsl(217, 33%, 16%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(217, 91%, 53%)"
                fill="url(#revenueGrad)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Capacity Overview */}
        <div className="glass rounded-xl p-5 animate-fade-in" style={{ animationDelay: "500ms" }}>
          <h3 className="text-sm font-semibold font-display mb-4">Fleet Capacity</h3>
          <div className="flex justify-center mb-4">
            <CapacityMeter percentage={78} label="Overall Utilization" size="lg" />
          </div>
          <div className="space-y-3">
            {capacityData.map((item) => (
              <div key={item.route} className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{item.route}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${item.utilization}%`,
                        backgroundColor:
                          item.utilization > 80
                            ? "hsl(160, 84%, 39%)"
                            : item.utilization > 50
                            ? "hsl(217, 91%, 53%)"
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
        {/* Recent Activity */}
        <div className="glass rounded-xl p-5 animate-fade-in" style={{ animationDelay: "600ms" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold font-display">Recent Activity</h3>
            <button className="text-xs text-primary hover:underline flex items-center gap-1">
              View all <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/30 transition-colors"
              >
                <div className="mt-0.5">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{item.action}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{item.route}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={item.status} />
                  <span className="text-xs text-muted-foreground">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Route Performance */}
        <div className="glass rounded-xl p-5 animate-fade-in" style={{ animationDelay: "700ms" }}>
          <h3 className="text-sm font-semibold font-display mb-4">Shipments by Route</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={capacityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 14%)" horizontal={false} />
              <XAxis type="number" stroke="hsl(215, 20%, 55%)" fontSize={12} />
              <YAxis dataKey="route" type="category" stroke="hsl(215, 20%, 55%)" fontSize={12} width={80} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222, 47%, 7%)",
                  border: "1px solid hsl(217, 33%, 16%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="utilization" fill="hsl(217, 91%, 53%)" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  );
};

export default Index;
