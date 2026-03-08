import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Users, Truck, Package, BarChart3, Shield, AlertTriangle,
  TrendingUp, CheckCircle2, Clock, Activity, Globe,
  UserCheck, UserX, DollarSign, ChevronRight, Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CompanyDetailSheet, type CompanyData } from "@/components/admin/CompanyDetailSheet";

const companyUsers: CompanyData[] = [
  {
    id: "U-001", name: "TransEurope GmbH", role: "transport_company", status: "active", joined: "2026-03-07",
    totalOrders: 1284, completedOrders: 1102, activeOrders: 156, cancelledOrders: 26,
    totalDrivers: 42, activeDrivers: 38, totalTrucks: 35, activeTrucks: 31,
    revenue: "€482K", rating: 4.8, onTimeRate: 94, fleetHealth: 88,
    avgDeliveryTime: "18h", disputeCount: 3,
    topRoutes: [
      { from: "Amsterdam", to: "Berlin", count: 342 },
      { from: "Hamburg", to: "Munich", count: 198 },
      { from: "Frankfurt", to: "Vienna", count: 156 },
    ],
    recentDrivers: [
      { name: "Erik Müller", status: "active", trips: 142 },
      { name: "Anna Jensen", status: "active", trips: 121 },
      { name: "Jan Novák", status: "idle", trips: 63 },
    ],
  },
  {
    id: "U-002", name: "FastGoods Ltd", role: "business", status: "active", joined: "2026-03-07",
    totalOrders: 567, completedOrders: 498, activeOrders: 52, cancelledOrders: 17,
    totalDrivers: 0, activeDrivers: 0, totalTrucks: 0, activeTrucks: 0,
    revenue: "€215K", rating: 4.6, onTimeRate: 91, fleetHealth: 0,
    avgDeliveryTime: "22h", disputeCount: 1,
    topRoutes: [
      { from: "London", to: "Paris", count: 187 },
      { from: "Manchester", to: "Amsterdam", count: 95 },
    ],
    recentDrivers: [],
  },
  {
    id: "U-003", name: "Marco Rossi", role: "driver", status: "pending", joined: "2026-03-06",
    totalOrders: 87, completedOrders: 82, activeOrders: 5, cancelledOrders: 0,
    totalDrivers: 1, activeDrivers: 1, totalTrucks: 1, activeTrucks: 1,
    revenue: "€34K", rating: 4.5, onTimeRate: 96, fleetHealth: 92,
    avgDeliveryTime: "14h", disputeCount: 0,
    topRoutes: [
      { from: "Rome", to: "Milan", count: 45 },
      { from: "Naples", to: "Florence", count: 28 },
    ],
    recentDrivers: [{ name: "Marco Rossi", status: "pending", trips: 87 }],
  },
  {
    id: "U-004", name: "NordFreight AS", role: "transport_company", status: "active", joined: "2026-03-06",
    totalOrders: 2103, completedOrders: 1890, activeOrders: 178, cancelledOrders: 35,
    totalDrivers: 68, activeDrivers: 61, totalTrucks: 52, activeTrucks: 48,
    revenue: "€891K", rating: 4.9, onTimeRate: 97, fleetHealth: 94,
    avgDeliveryTime: "16h", disputeCount: 2,
    topRoutes: [
      { from: "Oslo", to: "Stockholm", count: 520 },
      { from: "Copenhagen", to: "Hamburg", count: 412 },
      { from: "Helsinki", to: "Tallinn", count: 198 },
    ],
    recentDrivers: [
      { name: "Lars Eriksen", status: "active", trips: 234 },
      { name: "Sven Borg", status: "active", trips: 198 },
      { name: "Inga Nilsson", status: "idle", trips: 76 },
    ],
  },
  {
    id: "U-005", name: "Elena Müller", role: "driver", status: "suspended", joined: "2026-03-05",
    totalOrders: 34, completedOrders: 28, activeOrders: 0, cancelledOrders: 6,
    totalDrivers: 1, activeDrivers: 0, totalTrucks: 1, activeTrucks: 0,
    revenue: "€12K", rating: 3.8, onTimeRate: 82, fleetHealth: 65,
    avgDeliveryTime: "24h", disputeCount: 4,
    topRoutes: [{ from: "Berlin", to: "Prague", count: 21 }],
    recentDrivers: [{ name: "Elena Müller", status: "suspended", trips: 34 }],
  },
];

const alerts = [
  { msg: "3 driver verifications pending", type: "warning", icon: UserCheck },
  { msg: "System backup completed", type: "success", icon: CheckCircle2 },
  { msg: "2 disputes require attention", type: "error", icon: AlertTriangle },
  { msg: "Peak traffic on AMS→BER route", type: "warning", icon: Activity },
];

const roleColors: Record<string, string> = {
  transport_company: "bg-primary/10 text-primary",
  business: "bg-accent/10 text-accent",
  driver: "bg-warning/10 text-warning",
  admin: "bg-destructive/10 text-destructive",
};

const AdminDashboard = () => {
  const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const handleCompanyClick = (company: CompanyData) => {
    setSelectedCompany(company);
    setSheetOpen(true);
  };

  return (
    <AppLayout title="Admin Panel" subtitle="Platform management & analytics">

      {/* Hero Stats Bento */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total Users", value: "1,247", sub: "+12%", color: "text-primary", bg: "bg-primary/10" },
          { icon: Truck, label: "Active Trucks", value: "342", sub: "+8%", color: "text-accent", bg: "bg-accent/10" },
          { icon: Package, label: "Shipments", value: "5,891", sub: "+23%", color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: "€128K", sub: "+15%", color: "text-primary", bg: "bg-primary/10" },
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

      {/* Platform Health + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        {/* System Health */}
        <div className="glass rounded-2xl p-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold">System Health</h3>
          </div>
          <div className="space-y-3">
            {[
              { label: "API Uptime", value: 99.9, color: "bg-accent" },
              { label: "DB Performance", value: 94, color: "bg-primary" },
              { label: "Edge Functions", value: 98.5, color: "bg-accent" },
              { label: "Storage", value: 67, color: "bg-warning" },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="font-medium">{m.value}%</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "60ms" }}>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <h3 className="text-sm font-semibold">Alerts</h3>
            <span className="ml-auto text-[10px] bg-warning/10 text-warning px-2 py-0.5 rounded-full font-medium">{alerts.length}</span>
          </div>
          <div className="space-y-2">
            {alerts.map((a, i) => {
              const Icon = a.icon;
              return (
                <div key={i} className={`flex items-center gap-2.5 p-2.5 rounded-lg text-xs cursor-pointer hover:opacity-80 transition-opacity ${
                  a.type === "warning" ? "bg-warning/10 text-warning" :
                  a.type === "error" ? "bg-destructive/10 text-destructive" :
                  "bg-accent/10 text-accent"
                }`} onClick={() => toast.info(a.msg)}>
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-medium">{a.msg}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass rounded-2xl p-4 animate-fade-in" style={{ animationDelay: "120ms" }}>
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: UserCheck, label: "Verify Drivers", color: "text-accent", bg: "bg-accent/10" },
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
      </div>

      {/* User Management */}
      <div className="glass rounded-2xl overflow-hidden animate-fade-in">
        <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Logistics Companies & Users</h3>
          <Button size="sm" variant="outline" className="text-[10px] h-6 border-border/30" onClick={() => toast.info("Full user management coming soon")}>
            View All
          </Button>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/20">
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Company / User</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Role</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Orders</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Fleet</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Status</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {companyUsers.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-border/10 hover:bg-secondary/20 transition-colors cursor-pointer"
                  onClick={() => handleCompanyClick(u)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                        {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-xs font-medium">{u.name}</p>
                        <p className="text-[10px] text-muted-foreground">{u.id} · {u.joined}</p>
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
                      <span className="font-bold">{u.totalOrders.toLocaleString()}</span>
                      <span className="text-muted-foreground ml-1 text-[10px]">({u.activeOrders} active)</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-[10px]">
                      {u.totalTrucks > 0 && (
                        <>
                          <span className="flex items-center gap-0.5"><Truck className="h-3 w-3 text-muted-foreground" /> {u.activeTrucks}/{u.totalTrucks}</span>
                          <span className="flex items-center gap-0.5"><Users className="h-3 w-3 text-muted-foreground" /> {u.activeDrivers}/{u.totalDrivers}</span>
                        </>
                      )}
                      {u.totalTrucks === 0 && <span className="text-muted-foreground">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[10px] h-6 text-primary gap-1"
                      onClick={(e) => { e.stopPropagation(); handleCompanyClick(u); }}
                    >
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
          {companyUsers.map((u) => (
            <div
              key={u.id}
              className="px-4 py-3 flex items-center gap-3 cursor-pointer active:bg-secondary/20 transition-colors"
              onClick={() => handleCompanyClick(u)}
            >
              <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0">
                {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{u.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium capitalize ${roleColors[u.role] || "bg-secondary text-muted-foreground"}`}>
                    {u.role.replace("_", " ")}
                  </span>
                  <StatusBadge status={u.status} />
                </div>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                  <span>{u.totalOrders} orders</span>
                  {u.totalTrucks > 0 && <span>{u.totalTrucks} trucks</span>}
                  {u.totalDrivers > 0 && <span>{u.totalDrivers} drivers</span>}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Company Detail Sheet */}
      <CompanyDetailSheet company={selectedCompany} open={sheetOpen} onOpenChange={setSheetOpen} />
    </AppLayout>
  );
};

export default AdminDashboard;
