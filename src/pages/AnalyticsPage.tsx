import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { CapacityMeter } from "@/components/CapacityMeter";
import { BarChart3, TrendingUp, Truck, Clock } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

const monthlyData = [
  { month: "Jan", shipments: 320, revenue: 48000 },
  { month: "Feb", shipments: 380, revenue: 56000 },
  { month: "Mar", shipments: 420, revenue: 62000 },
  { month: "Apr", shipments: 390, revenue: 58000 },
  { month: "May", shipments: 450, revenue: 71000 },
  { month: "Jun", shipments: 510, revenue: 82000 },
];

const routeBreakdown = [
  { name: "AMS→BER", value: 28 },
  { name: "PAR→LON", value: 22 },
  { name: "MAD→LIS", value: 18 },
  { name: "ROM→MIL", value: 16 },
  { name: "Other", value: 16 },
];

const COLORS = [
  "hsl(36, 60%, 48%)", "hsl(30, 55%, 42%)", "hsl(152, 60%, 40%)",
  "hsl(38, 92%, 50%)", "hsl(30, 10%, 65%)",
];

const tooltipStyle = {
  backgroundColor: "hsl(40, 25%, 93%)",
  border: "1px solid hsl(36, 20%, 82%)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "hsl(30, 10%, 15%)",
};

const AnalyticsPage = () => {
  return (
    <AppLayout title="Analytics" subtitle="Logistics performance insights">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <KpiCard title="Total Shipments" value="2,470" change="+18%" changeType="positive" icon={BarChart3} accentColor="primary" delay={0} />
        <KpiCard title="Revenue (YTD)" value="€377K" change="+24%" changeType="positive" icon={TrendingUp} accentColor="accent" delay={100} />
        <KpiCard title="Avg. Utilization" value="78%" change="+5%" changeType="positive" icon={Truck} accentColor="primary" delay={200} />
        <KpiCard title="Avg. Delivery Time" value="8.2h" change="-12%" changeType="positive" icon={Clock} accentColor="warning" delay={300} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 glass rounded-xl p-4 md:p-5 animate-fade-in" style={{ animationDelay: "400ms" }}>
          <h3 className="text-sm font-semibold font-display mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
              <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={12} />
              <YAxis stroke="hsl(30, 10%, 45%)" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(152, 60%, 40%)" fill="url(#revGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-xl p-4 md:p-5 animate-fade-in" style={{ animationDelay: "500ms" }}>
          <h3 className="text-sm font-semibold font-display mb-4">Routes Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={routeBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {routeBreakdown.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {routeBreakdown.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  {item.name}
                </span>
                <span className="font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass rounded-xl p-4 md:p-5 animate-fade-in" style={{ animationDelay: "600ms" }}>
        <h3 className="text-sm font-semibold font-display mb-4">Capacity by Route</h3>
        <div className="grid grid-cols-3 md:flex md:flex-wrap md:justify-center gap-4 md:gap-8">
          <CapacityMeter percentage={87} label="AMS → BER" size="sm" />
          <CapacityMeter percentage={72} label="PAR → LON" size="sm" />
          <CapacityMeter percentage={94} label="MAD → LIS" size="sm" />
          <CapacityMeter percentage={65} label="ROM → MIL" size="sm" />
          <CapacityMeter percentage={81} label="VIE → PRA" size="sm" />
        </div>
      </div>
    </AppLayout>
  );
};

export default AnalyticsPage;
