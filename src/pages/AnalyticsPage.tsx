import { AppLayout } from "@/components/AppLayout";
import { CapacityMeter } from "@/components/CapacityMeter";
import {
  BarChart3, TrendingUp, Truck, Clock, DollarSign, Package,
  ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar,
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

const COLORS = ["hsl(36, 60%, 48%)", "hsl(30, 55%, 42%)", "hsl(152, 60%, 40%)", "hsl(38, 92%, 50%)", "hsl(30, 10%, 65%)"];

const tooltipStyle = {
  backgroundColor: "hsl(40, 25%, 93%)",
  border: "1px solid hsl(36, 20%, 82%)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "hsl(30, 10%, 15%)",
};

const AnalyticsPage = () => {
  return (
    <AppLayout title="Analytics" subtitle="Performance insights">
      {/* Bento Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Shipments", value: "2,470", sub: "+18%", up: true, color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Revenue (YTD)", value: "€377K", sub: "+24%", up: true, color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Utilization", value: "78%", sub: "+5%", up: true, color: "text-primary", bg: "bg-primary/10" },
          { icon: Clock, label: "Avg Delivery", value: "8.2h", sub: "-12%", up: false, color: "text-warning", bg: "bg-warning/10" },
        ].map(({ icon: Icon, label, value, sub, up, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-2`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-xl font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <div className="flex items-center gap-0.5 mt-0.5">
              {up ? <ArrowUpRight className="h-3 w-3 text-accent" /> : <ArrowDownRight className="h-3 w-3 text-accent" />}
              <span className="text-[10px] font-medium text-accent">{sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart + Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2 glass rounded-2xl p-4 animate-fade-in">
          <h3 className="text-sm font-semibold mb-3">Revenue Trend</h3>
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
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <h3 className="text-sm font-semibold mb-3">Routes Breakdown</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={routeBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {routeBreakdown.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {routeBreakdown.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-[10px]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  {item.name}
                </span>
                <span className="font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Capacity Meters + Shipments Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "200ms" }}>
          <h3 className="text-sm font-semibold mb-4">Capacity by Route</h3>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 justify-items-center">
            <CapacityMeter percentage={87} label="AMS→BER" size="sm" />
            <CapacityMeter percentage={72} label="PAR→LON" size="sm" />
            <CapacityMeter percentage={94} label="MAD→LIS" size="sm" />
            <CapacityMeter percentage={65} label="ROM→MIL" size="sm" />
            <CapacityMeter percentage={81} label="VIE→PRA" size="sm" />
          </div>
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "300ms" }}>
          <h3 className="text-sm font-semibold mb-3">Monthly Shipments</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
              <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="shipments" fill="hsl(36, 60%, 48%)" radius={[4, 4, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  );
};

export default AnalyticsPage;
