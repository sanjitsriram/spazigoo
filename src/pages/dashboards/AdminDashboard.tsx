import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Users, Truck, Package, BarChart3, Shield, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const stats = [
  { title: "Total Users", value: "1,247", change: "+12%", icon: Users },
  { title: "Active Trucks", value: "342", change: "+8%", icon: Truck },
  { title: "Total Shipments", value: "5,891", change: "+23%", icon: Package },
  { title: "Platform Revenue", value: "€128K", change: "+15%", icon: BarChart3 },
];

const recentUsers = [
  { id: "U-001", name: "TransEurope GmbH", role: "transport_company", status: "active", joined: "2026-03-07" },
  { id: "U-002", name: "FastGoods Ltd", role: "business", status: "active", joined: "2026-03-07" },
  { id: "U-003", name: "Marco Rossi", role: "driver", status: "pending", joined: "2026-03-06" },
  { id: "U-004", name: "NordFreight AS", role: "transport_company", status: "active", joined: "2026-03-06" },
  { id: "U-005", name: "Elena Müller", role: "driver", status: "suspended", joined: "2026-03-05" },
];

const alerts = [
  { msg: "3 driver verifications pending", type: "warning" },
  { msg: "System backup completed", type: "success" },
  { msg: "2 disputes require attention", type: "error" },
];

const AdminDashboard = () => {
  return (
    <AppLayout title="Admin Dashboard" subtitle="Platform overview & management">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <KpiCard key={i} title={s.title} value={s.value} change={s.change} icon={<s.icon className="h-5 w-5" />} />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* User Management */}
        <div className="lg:col-span-2 glass rounded-xl overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-5 py-3 border-b border-border/30">
            <h3 className="text-sm font-semibold">Recent Users</h3>
            <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => toast.info("Full user management coming soon")}>
              View All
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/20">
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase px-5 py-2">User</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase px-5 py-2">Role</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase px-5 py-2">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase px-5 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u) => (
                  <tr key={u.id} className="border-b border-border/10 hover:bg-secondary/20 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.id} · {u.joined}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground capitalize">
                        {u.role.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3"><StatusBadge status={u.status} /></td>
                    <td className="px-5 py-3">
                      <Button size="sm" variant="ghost" className="text-xs h-7 text-primary" onClick={() => toast.info(`Managing ${u.name}`)}>
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alerts & System */}
        <div className="space-y-4">
          <div className="glass rounded-xl p-5 animate-fade-in">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-accent" /> System Alerts
            </h3>
            <div className="space-y-3">
              {alerts.map((a, i) => (
                <div key={i} className={`text-xs p-3 rounded-lg border ${
                  a.type === "warning" ? "border-accent/30 bg-accent/5 text-accent" :
                  a.type === "error" ? "border-destructive/30 bg-destructive/5 text-destructive" :
                  "border-primary/30 bg-primary/5 text-primary"
                }`}>
                  {a.msg}
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-xl p-5 animate-fade-in">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" /> Quick Actions
            </h3>
            <div className="space-y-2">
              {["Verify Drivers", "Review Disputes", "Export Reports", "System Settings"].map((action) => (
                <Button key={action} variant="outline" size="sm" className="w-full justify-start text-xs h-8 border-border/30" onClick={() => toast.info(`${action} coming soon`)}>
                  {action}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminDashboard;
