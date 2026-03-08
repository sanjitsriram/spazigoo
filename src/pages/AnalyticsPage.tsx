import { useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { CapacityMeter } from "@/components/CapacityMeter";
import { useAuth } from "@/contexts/AuthContext";
import {
  BarChart3, TrendingUp, Truck, Clock, DollarSign, Package,
  ArrowUpRight, ArrowDownRight, Users, Building2, Activity,
  ShieldCheck, AlertTriangle, Globe,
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
const platformRevenue = [
  { month: "Oct", revenue: 82000, users: 980 },
  { month: "Nov", revenue: 95000, users: 1050 },
  { month: "Dec", revenue: 88000, users: 1100 },
  { month: "Jan", revenue: 102000, users: 1150 },
  { month: "Feb", revenue: 115000, users: 1200 },
  { month: "Mar", revenue: 128000, users: 1247 },
];

const revenueByCompany = [
  { name: "NordFreight AS", value: 35 },
  { name: "TransEurope GmbH", value: 28 },
  { name: "LogiPrime SA", value: 18 },
  { name: "Others", value: 19 },
];

const shipmentsByStatus = [
  { month: "Oct", delivered: 420, transit: 85, pending: 32 },
  { month: "Nov", delivered: 480, transit: 92, pending: 28 },
  { month: "Dec", delivered: 445, transit: 78, pending: 35 },
  { month: "Jan", delivered: 510, transit: 95, pending: 30 },
  { month: "Feb", delivered: 560, transit: 102, pending: 25 },
  { month: "Mar", delivered: 590, transit: 110, pending: 22 },
];

const userGrowth = [
  { month: "Oct", total: 980, new: 85 },
  { month: "Nov", total: 1050, new: 70 },
  { month: "Dec", total: 1100, new: 50 },
  { month: "Jan", total: 1150, new: 50 },
  { month: "Feb", total: 1200, new: 50 },
  { month: "Mar", total: 1247, new: 47 },
];

const AdminAnalyticsPage = () => {
  return (
    <AppLayout title="Platform Analytics" subtitle="Global performance insights">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: DollarSign, label: "Total Revenue", value: "€610K", sub: "+24%", up: true, color: "text-primary", bg: "bg-primary/10" },
          { icon: Users, label: "Total Users", value: "1,247", sub: "+12%", up: true, color: "text-accent", bg: "bg-accent/10" },
          { icon: Package, label: "Shipments", value: "5,891", sub: "+23%", up: true, color: "text-warning", bg: "bg-warning/10" },
          { icon: Truck, label: "Fleet Utilization", value: "84%", sub: "+5%", up: true, color: "text-primary", bg: "bg-primary/10" },
          { icon: ShieldCheck, label: "SLA Compliance", value: "96%", sub: "+2%", up: true, color: "text-accent", bg: "bg-accent/10" },
        ].map(({ icon: Icon, label, value, sub, up, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <div className="flex items-center gap-0.5 mt-0.5">
              {up ? <ArrowUpRight className="h-3 w-3 text-accent" /> : <ArrowDownRight className="h-3 w-3 text-destructive" />}
              <span className="text-[10px] font-medium text-accent">{sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Trend + Revenue by Company */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2 glass rounded-2xl p-4 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">Platform Revenue</h3>
            <span className="text-[10px] text-accent font-medium">+24% YoY</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={platformRevenue}>
              <defs>
                <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(152, 60%, 40%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
              <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} tickFormatter={v => `€${v/1000}K`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`€${v.toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(152, 60%, 40%)" fill="url(#adminRevGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "80ms" }}>
          <h3 className="text-sm font-semibold mb-3">Revenue by Company</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={revenueByCompany} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {revenueByCompany.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {revenueByCompany.map((item, i) => (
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

      {/* User Growth + Shipments by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "120ms" }}>
          <div className="flex items-center gap-2 mb-3">
            <Users className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">User Growth</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
              <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="total" stroke="hsl(36, 60%, 48%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(36, 60%, 48%)" }} />
              <Line type="monotone" dataKey="new" stroke="hsl(152, 60%, 40%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(152, 60%, 40%)" }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-primary" /> Total Users</span>
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-accent" /> New Users</span>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "160ms" }}>
          <div className="flex items-center gap-2 mb-3">
            <Package className="h-4 w-4 text-warning" />
            <h3 className="text-sm font-semibold">Shipments Overview</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={shipmentsByStatus}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(36, 20%, 85%)" />
              <XAxis dataKey="month" stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <YAxis stroke="hsl(30, 10%, 45%)" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="delivered" fill="hsl(152, 60%, 40%)" radius={[2, 2, 0, 0]} stackId="a" />
              <Bar dataKey="transit" fill="hsl(36, 60%, 48%)" radius={[2, 2, 0, 0]} stackId="a" />
              <Bar dataKey="pending" fill="hsl(38, 92%, 50%)" radius={[2, 2, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-accent" /> Delivered</span>
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-primary" /> In Transit</span>
            <span className="flex items-center gap-1.5 text-[10px]"><span className="h-2 w-2 rounded-full bg-warning" /> Pending</span>
          </div>
        </div>
      </div>

      {/* Platform Health */}
      <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold">Platform Metrics</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Avg Delivery Time", value: "8.2h", sub: "↓ 12% from last month", good: true },
            { label: "Dispute Rate", value: "1.8%", sub: "↓ 0.3% from last month", good: true },
            { label: "Fleet Uptime", value: "94.5%", sub: "↑ 2% from last month", good: true },
            { label: "Active Routes", value: "127", sub: "↑ 15 new this month", good: true },
          ].map(({ label, value, sub, good }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold font-display">{value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
              <p className={`text-[9px] mt-1 ${good ? "text-accent" : "text-destructive"}`}>{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

/* ─── Standard Analytics (non-admin) ─── */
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

const StandardAnalyticsPage = () => {
  return (
    <AppLayout title="Analytics" subtitle="Performance insights">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Shipments", value: "2,470", sub: "+18%", up: true, color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Revenue (YTD)", value: "€377K", sub: "+24%", up: true, color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Utilization", value: "78%", sub: "+5%", up: true, color: "text-primary", bg: "bg-primary/10" },
          { icon: Clock, label: "Avg Delivery", value: "8.2h", sub: "-12%", up: false, color: "text-warning", bg: "bg-warning/10" },
        ].map(({ icon: Icon, label, value, sub, up, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-4 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-2`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-xl font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <div className="flex items-center gap-0.5 mt-0.5">
              {up ? <ArrowUpRight className="h-3 w-3 text-accent" /> : <ArrowDownRight className="h-3 w-3 text-accent" />}
              <span className="text-[10px] font-medium text-accent">{sub}</span>
            </div>
          </div>
        ))}
      </div>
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
                {routeBreakdown.map((_, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {routeBreakdown.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-[10px]">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />{item.name}</span>
                <span className="font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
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

const AnalyticsPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminAnalyticsPage />;
  return <StandardAnalyticsPage />;
};

export default AnalyticsPage;
