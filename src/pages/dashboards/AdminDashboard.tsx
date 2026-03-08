import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Users, Truck, Package, BarChart3, Shield, AlertTriangle,
  TrendingUp, CheckCircle2, Clock, Activity, Globe,
  UserCheck, UserX, DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

const recentUsers = [
  { id: "U-001", name: "TransEurope GmbH", role: "transport_company", status: "active", joined: "2026-03-07" },
  { id: "U-002", name: "FastGoods Ltd", role: "business", status: "active", joined: "2026-03-07" },
  { id: "U-003", name: "Marco Rossi", role: "driver", status: "pending", joined: "2026-03-06" },
  { id: "U-004", name: "NordFreight AS", role: "transport_company", status: "active", joined: "2026-03-06" },
  { id: "U-005", name: "Elena Müller", role: "driver", status: "suspended", joined: "2026-03-05" },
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
          <h3 className="text-sm font-semibold">Recent Users</h3>
          <Button size="sm" variant="outline" className="text-[10px] h-6 border-border/30" onClick={() => toast.info("Full user management coming soon")}>
            View All
          </Button>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/20">
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">User</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Role</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Status</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Joined</th>
                <th className="text-left text-[10px] font-medium text-muted-foreground uppercase px-4 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((u) => (
                <tr key={u.id} className="border-b border-border/10 hover:bg-secondary/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                        {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-xs font-medium">{u.name}</p>
                        <p className="text-[10px] text-muted-foreground">{u.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${roleColors[u.role] || "bg-secondary text-muted-foreground"}`}>
                      {u.role.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{u.joined}</td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" className="text-[10px] h-6 text-primary" onClick={() => toast.info(`Managing ${u.name}`)}>
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-border/10">
          {recentUsers.map((u) => (
            <div key={u.id} className="px-4 py-3 flex items-center gap-3">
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
              </div>
              <Button size="sm" variant="ghost" className="text-[10px] h-6 text-primary shrink-0" onClick={() => toast.info(`Managing ${u.name}`)}>
                Manage
              </Button>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminDashboard;
