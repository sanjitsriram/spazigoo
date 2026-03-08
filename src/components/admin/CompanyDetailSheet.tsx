import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { StatusBadge } from "@/components/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Truck, Users, Package, DollarSign, TrendingUp, MapPin,
  Star, Clock, ShieldCheck, BarChart3, ChevronRight, Activity,
} from "lucide-react";

export interface CompanyData {
  id: string;
  name: string;
  role: string;
  status: string;
  joined: string;
  // Detail data
  totalOrders: number;
  completedOrders: number;
  activeOrders: number;
  cancelledOrders: number;
  totalDrivers: number;
  activeDrivers: number;
  totalTrucks: number;
  activeTrucks: number;
  revenue: string;
  rating: number;
  onTimeRate: number;
  topRoutes: { from: string; to: string; count: number }[];
  recentDrivers: { name: string; status: string; trips: number }[];
  fleetHealth: number;
  avgDeliveryTime: string;
  disputeCount: number;
}

interface Props {
  company: CompanyData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CompanyDetailSheet({ company, open, onOpenChange }: Props) {
  if (!company) return null;

  const orderCompletion = Math.round((company.completedOrders / company.totalOrders) * 100);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto bg-background border-border/30">
        <SheetHeader className="pb-4 border-b border-border/20">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
              {company.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-base truncate">{company.name}</SheetTitle>
              <SheetDescription className="flex items-center gap-2 mt-0.5">
                <span className="capitalize text-xs">{company.role.replace("_", " ")}</span>
                <StatusBadge status={company.status} />
              </SheetDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-warning fill-warning" />
              <span className="text-sm font-semibold">{company.rating}</span>
            </div>
            <span className="text-xs text-muted-foreground">· Joined {company.joined}</span>
          </div>
        </SheetHeader>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          {[
            { icon: Package, label: "Total Orders", value: company.totalOrders.toLocaleString(), color: "text-primary", bg: "bg-primary/10" },
            { icon: DollarSign, label: "Revenue", value: company.revenue, color: "text-accent", bg: "bg-accent/10" },
            { icon: Users, label: "Drivers", value: `${company.activeDrivers}/${company.totalDrivers}`, color: "text-warning", bg: "bg-warning/10" },
            { icon: Truck, label: "Trucks", value: `${company.activeTrucks}/${company.totalTrucks}`, color: "text-primary", bg: "bg-primary/10" },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="glass rounded-xl p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${bg} shrink-0`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div>
                <p className="text-sm font-bold">{value}</p>
                <p className="text-[10px] text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Breakdown */}
        <div className="glass rounded-xl p-4 mt-4">
          <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-primary" /> Order Breakdown
          </h4>
          <div className="space-y-2.5">
            {[
              { label: "Completed", value: company.completedOrders, total: company.totalOrders, color: "bg-accent" },
              { label: "Active", value: company.activeOrders, total: company.totalOrders, color: "bg-primary" },
              { label: "Cancelled", value: company.cancelledOrders, total: company.totalOrders, color: "bg-destructive" },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-medium">{item.value}</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full rounded-full ${item.color} transition-all`} style={{ width: `${(item.value / item.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-border/20 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Completion Rate</span>
            <span className="font-bold text-accent">{orderCompletion}%</span>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-3 gap-2.5 mt-4">
          {[
            { icon: Clock, label: "Avg Delivery", value: company.avgDeliveryTime },
            { icon: TrendingUp, label: "On-Time", value: `${company.onTimeRate}%` },
            { icon: ShieldCheck, label: "Disputes", value: String(company.disputeCount) },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass rounded-xl p-3 text-center">
              <Icon className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
              <p className="text-sm font-bold">{value}</p>
              <p className="text-[9px] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {/* Fleet Health */}
        <div className="glass rounded-xl p-4 mt-4">
          <h4 className="text-xs font-semibold mb-2 flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-accent" /> Fleet Health
          </h4>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="bg-secondary/50 rounded-full h-2 overflow-hidden">
                <div className={`h-full rounded-full ${company.fleetHealth >= 80 ? 'bg-accent' : company.fleetHealth >= 50 ? 'bg-warning' : 'bg-destructive'} transition-all`} style={{ width: `${company.fleetHealth}%` }} />
              </div>
            </div>
            <span className="text-sm font-bold">{company.fleetHealth}%</span>
          </div>
        </div>

        {/* Top Routes */}
        <div className="glass rounded-xl p-4 mt-4">
          <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-warning" /> Top Routes
          </h4>
          <div className="space-y-2">
            {company.topRoutes.map((route, i) => (
              <div key={i} className="flex items-center justify-between text-xs bg-secondary/30 rounded-lg px-3 py-2">
                <span className="font-medium">{route.from} → {route.to}</span>
                <span className="text-muted-foreground">{route.count} trips</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Drivers */}
        <div className="glass rounded-xl p-4 mt-4">
          <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-primary" /> Drivers
          </h4>
          <div className="space-y-2">
            {company.recentDrivers.map((driver, i) => (
              <div key={i} className="flex items-center gap-3 text-xs">
                <div className="h-7 w-7 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold shrink-0">
                  {driver.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{driver.name}</p>
                  <p className="text-[10px] text-muted-foreground">{driver.trips} trips</p>
                </div>
                <StatusBadge status={driver.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2.5 mt-4 pb-4">
          <Button variant="outline" size="sm" className="text-xs border-border/30" onClick={() => toast.info("Full report coming soon")}>
            <BarChart3 className="h-3.5 w-3.5 mr-1" /> Full Report
          </Button>
          <Button size="sm" className="text-xs" onClick={() => toast.info(`Contacting ${company.name}`)}>
            Contact <ChevronRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
