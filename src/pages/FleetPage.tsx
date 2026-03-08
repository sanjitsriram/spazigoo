import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  Truck, Fuel, MapPin, Search, Filter, Gauge, Activity, Wrench,
  Building2, ShieldCheck, AlertTriangle, Calendar, Eye, FileText,
  CheckCircle2, Clock, DollarSign,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { toast } from "sonner";

const adminTrucks = [
  { id: "T-045", type: "Semi-Trailer", capacity: "24 pallets", driver: "Erik Müller", company: "TransEurope GmbH", status: "active", route: "Amsterdam → Berlin", fuel: 72, mileage: "142,300 km", insurance: "valid", lastService: "2026-02-20", nextService: "2026-04-20", compliance: true, revenue: "€48K" },
  { id: "T-089", type: "Refrigerated", capacity: "18 pallets", driver: "Sophie Martin", company: "NordFreight AS", status: "in-transit", route: "Paris → London", fuel: 58, mileage: "98,700 km", insurance: "valid", lastService: "2026-01-15", nextService: "2026-03-15", compliance: true, revenue: "€62K" },
  { id: "T-112", type: "Flatbed", capacity: "20 pallets", driver: "Carlos Garcia", company: "TransEurope GmbH", status: "idle", route: "—", fuel: 91, mileage: "67,200 km", insurance: "valid", lastService: "2026-02-28", nextService: "2026-04-28", compliance: true, revenue: "€29K" },
  { id: "T-023", type: "Box Truck", capacity: "12 pallets", driver: "Luca Romano", company: "LogiPrime SA", status: "active", route: "Rome → Milan", fuel: 45, mileage: "203,500 km", insurance: "expiring", lastService: "2025-12-10", nextService: "2026-03-10", compliance: false, revenue: "€35K" },
  { id: "T-067", type: "Semi-Trailer", capacity: "24 pallets", driver: "Jan Novák", company: "NordFreight AS", status: "maintenance", route: "—", fuel: 33, mileage: "178,900 km", insurance: "valid", lastService: "2026-03-01", nextService: "2026-05-01", compliance: true, revenue: "€41K" },
  { id: "T-098", type: "Curtain-Side", capacity: "22 pallets", driver: "Anna Jensen", company: "TransEurope GmbH", status: "active", route: "Hamburg → Copenhagen", fuel: 67, mileage: "115,400 km", insurance: "valid", lastService: "2026-02-05", nextService: "2026-04-05", compliance: true, revenue: "€38K" },
  { id: "T-134", type: "Refrigerated", capacity: "16 pallets", driver: "Max Fischer", company: "LogiPrime SA", status: "active", route: "Zurich → Munich", fuel: 82, mileage: "56,100 km", insurance: "valid", lastService: "2026-02-25", nextService: "2026-04-25", compliance: true, revenue: "€44K" },
];

const AdminFleetPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [companyFilter, setCompanyFilter] = useState<string | null>(null);
  const [selectedTruck, setSelectedTruck] = useState<typeof adminTrucks[0] | null>(null);

  const filtered = useMemo(() => {
    return adminTrucks.filter((t) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || t.id.toLowerCase().includes(q) || t.driver.toLowerCase().includes(q) || t.company.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || t.status === statusFilter;
      const matchesCompany = !companyFilter || t.company === companyFilter;
      return matchesSearch && matchesStatus && matchesCompany;
    });
  }, [search, statusFilter, companyFilter]);

  const companies = [...new Set(adminTrucks.map(t => t.company))];
  const complianceIssues = adminTrucks.filter(t => !t.compliance).length;
  const activeCnt = adminTrucks.filter(t => t.status === "active" || t.status === "in-transit").length;

  return (
    <AppLayout title="Fleet Oversight" subtitle="Cross-company fleet management">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: Truck, label: "Total Vehicles", value: String(adminTrucks.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(activeCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: Wrench, label: "Maintenance", value: String(adminTrucks.filter(t => t.status === "maintenance").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: Building2, label: "Companies", value: String(companies.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: AlertTriangle, label: "Compliance Issues", value: String(complianceIssues), color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Company Fleet Breakdown */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <h3 className="text-xs font-semibold mb-3">Fleet by Company</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {companies.map(company => {
            const trucks = adminTrucks.filter(t => t.company === company);
            const active = trucks.filter(t => t.status === "active" || t.status === "in-transit").length;
            return (
              <div key={company} className="bg-secondary/30 rounded-lg p-3 cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => setCompanyFilter(companyFilter === company ? null : company)}>
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium truncate">{company}</span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-lg font-bold">{trucks.length}</span>
                    <span className="text-[10px] text-muted-foreground ml-1">trucks</span>
                  </div>
                  <span className="text-[10px] text-accent font-medium">{active} active</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(active / trucks.length) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search trucks, drivers, companies..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-72 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0 text-xs">
              <Filter className="h-3.5 w-3.5 mr-1" /> {statusFilter || "Status"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("in-transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("idle")}>Idle</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("maintenance")}>Maintenance</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {companyFilter && (
          <Button variant="ghost" size="sm" className="text-xs text-primary" onClick={() => setCompanyFilter(null)}>
            × {companyFilter}
          </Button>
        )}
      </div>

      {/* Truck Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((truck, i) => (
          <div key={truck.id} className={`glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer ${!truck.compliance ? "border-destructive/30" : ""}`}
            style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => setSelectedTruck(truck)}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                  truck.status === "active" || truck.status === "in-transit" ? "gradient-primary" : truck.status === "maintenance" ? "bg-destructive/10" : "bg-secondary"
                }`}>
                  <Truck className={`h-4 w-4 ${
                    truck.status === "active" || truck.status === "in-transit" ? "text-primary-foreground" : truck.status === "maintenance" ? "text-destructive" : "text-muted-foreground"
                  }`} />
                </div>
                <div>
                  <p className="text-sm font-bold">{truck.id}</p>
                  <p className="text-[10px] text-muted-foreground">{truck.type}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge status={truck.status} />
                {!truck.compliance && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
              </div>
            </div>

            <div className="flex items-center gap-1.5 mb-2.5">
              <Building2 className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">{truck.company}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Driver</span><span className="font-medium">{truck.driver}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Revenue</span><span className="font-medium text-primary">{truck.revenue}</span></div>
              {truck.route !== "—" && (
                <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Route</span><span className="font-medium">{truck.route}</span></div>
              )}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-muted-foreground flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</span>
                  <span className="font-medium">{truck.fuel}%</span>
                </div>
                <Progress value={truck.fuel} className="h-1.5" />
              </div>
            </div>

            {truck.insurance === "expiring" && (
              <div className="mt-2.5 bg-warning/10 text-warning text-[10px] font-medium rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <AlertTriangle className="h-3 w-3" /> Insurance expiring soon
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Detail Sheet */}
      <Sheet open={!!selectedTruck} onOpenChange={() => setSelectedTruck(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedTruck && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <SheetTitle className="text-base font-display flex items-center gap-2">
                  {selectedTruck.id} — {selectedTruck.type}
                  <StatusBadge status={selectedTruck.status} />
                </SheetTitle>
                <SheetDescription className="flex items-center gap-1.5">
                  <Building2 className="h-3 w-3" /> {selectedTruck.company}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4 pb-4">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Driver", value: selectedTruck.driver },
                    { label: "Capacity", value: selectedTruck.capacity },
                    { label: "Mileage", value: selectedTruck.mileage },
                    { label: "Revenue", value: selectedTruck.revenue },
                    { label: "Last Service", value: selectedTruck.lastService },
                    { label: "Next Service", value: selectedTruck.nextService },
                    { label: "Insurance", value: selectedTruck.insurance },
                    { label: "Fuel Level", value: `${selectedTruck.fuel}%` },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className={`text-sm font-medium mt-0.5 ${value === "expiring" ? "text-warning" : ""}`}>{value}</p>
                    </div>
                  ))}
                </div>
                <div className={`rounded-xl p-3 text-xs flex items-center gap-2 ${selectedTruck.compliance ? "bg-accent/10" : "bg-destructive/10"}`}>
                  {selectedTruck.compliance ? (
                    <><ShieldCheck className="h-4 w-4 text-accent" /><span className="text-accent font-medium">All compliance checks passed ✓</span></>
                  ) : (
                    <><AlertTriangle className="h-4 w-4 text-destructive" /><span className="text-destructive font-medium">Service overdue — requires immediate attention</span></>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button size="sm" className="text-xs" onClick={() => toast.info("Scheduling service...")}>
                    <Wrench className="h-3.5 w-3.5 mr-1" /> Schedule Service
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs border-border/30" onClick={() => toast.info("Generating report...")}>
                    <FileText className="h-3.5 w-3.5 mr-1" /> Vehicle Report
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
};

/* ─── Standard Fleet (non-admin) ─── */
const StandardFleetPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const allTrucks = [
    { id: "T-045", type: "Semi-Trailer", capacity: "24 pallets", driver: "Erik Müller", status: "active", route: "Amsterdam → Berlin", fuel: 72 },
    { id: "T-089", type: "Refrigerated", capacity: "18 pallets", driver: "Sophie Martin", status: "in-transit", route: "Paris → London", fuel: 58 },
    { id: "T-112", type: "Flatbed", capacity: "20 pallets", driver: "Carlos Garcia", status: "idle", route: "—", fuel: 91 },
    { id: "T-023", type: "Box Truck", capacity: "12 pallets", driver: "Luca Romano", status: "active", route: "Rome → Milan", fuel: 45 },
    { id: "T-067", type: "Semi-Trailer", capacity: "24 pallets", driver: "Jan Novák", status: "maintenance", route: "—", fuel: 33 },
    { id: "T-098", type: "Curtain-Side", capacity: "22 pallets", driver: "Anna Jensen", status: "active", route: "Hamburg → Copenhagen", fuel: 67 },
  ];

  const filtered = useMemo(() => {
    return allTrucks.filter((t) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || t.id.toLowerCase().includes(q) || t.driver.toLowerCase().includes(q) || t.type.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  return (
    <AppLayout title="Fleet" subtitle="Manage trucks and vehicles">
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Truck, label: "Total", value: String(allTrucks.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(allTrucks.filter(t => t.status === "active" || t.status === "in-transit").length), color: "text-accent", bg: "bg-accent/10" },
          { icon: Gauge, label: "Idle", value: String(allTrucks.filter(t => t.status === "idle").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: Wrench, label: "Maintenance", value: String(allTrucks.filter(t => t.status === "maintenance").length), color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-1.5 rounded-lg ${bg} mb-1`}><Icon className={`h-3.5 w-3.5 ${color}`} /></div>
            <p className="text-lg font-bold">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search trucks..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("in-transit")}>In Transit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("idle")}>Idle</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("maintenance")}>Maintenance</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((truck, i) => (
          <div key={truck.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer active:scale-[0.98]" style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => toast.info(`${truck.id} — ${truck.type}`, { description: `${truck.driver} · ${truck.route} · Fuel: ${truck.fuel}%` })}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${truck.status === "active" || truck.status === "in-transit" ? "gradient-primary" : truck.status === "maintenance" ? "bg-destructive/10" : "bg-secondary"}`}>
                  <Truck className={`h-4 w-4 ${truck.status === "active" || truck.status === "in-transit" ? "text-primary-foreground" : truck.status === "maintenance" ? "text-destructive" : "text-muted-foreground"}`} />
                </div>
                <div><p className="text-sm font-bold">{truck.id}</p><p className="text-[10px] text-muted-foreground">{truck.type}</p></div>
              </div>
              <StatusBadge status={truck.status} />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Driver</span><span className="font-medium">{truck.driver}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Capacity</span><span className="font-medium">{truck.capacity}</span></div>
              {truck.route !== "—" && <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Route</span><span className="font-medium">{truck.route}</span></div>}
              <div>
                <div className="flex items-center justify-between mb-1"><span className="text-muted-foreground flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</span><span className="font-medium">{truck.fuel}%</span></div>
                <Progress value={truck.fuel} className="h-1.5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

const FleetPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminFleetPage />;
  return <StandardFleetPage />;
};

export default FleetPage;
