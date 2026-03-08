import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import {
  Search, Filter, Plus, Package, Truck, MapPin, Clock,
  ArrowRight, DollarSign, Send, Building2, Eye, ShieldCheck,
  AlertTriangle, CheckCircle2, Ban, TrendingUp, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublishSpaceModal } from "@/components/PublishSpaceModal";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";

/* ─── Admin Dispatch Data ─── */
const adminDispatches = [
  { id: "D-001", company: "TransEurope GmbH", truck: "T-045", route: "Amsterdam → Berlin", origin: "Amsterdam", dest: "Berlin", freeUnits: 12, unitType: "pallets", departure: "Mar 9, 08:00", status: "available", price: "€480", margin: "€72", compliance: true },
  { id: "D-002", company: "NordFreight AS", truck: "T-089", route: "Paris → London", origin: "Paris", dest: "London", freeUnits: 800, unitType: "kg", departure: "Mar 9, 14:30", status: "booked", price: "€650", margin: "€98", compliance: true },
  { id: "D-003", company: "TransEurope GmbH", truck: "T-112", route: "Madrid → Lisbon", origin: "Madrid", dest: "Lisbon", freeUnits: 6, unitType: "pallets", departure: "Mar 10, 06:00", status: "available", price: "€320", margin: "€48", compliance: true },
  { id: "D-004", company: "LogiPrime SA", truck: "T-023", route: "Rome → Milan", origin: "Rome", dest: "Milan", freeUnits: 4.5, unitType: "m³", departure: "Mar 10, 10:00", status: "flagged", price: "€280", margin: "€42", compliance: false },
  { id: "D-005", company: "NordFreight AS", truck: "T-067", route: "Vienna → Prague", origin: "Vienna", dest: "Prague", freeUnits: 18, unitType: "pallets", departure: "Mar 11, 07:00", status: "available", price: "€520", margin: "€78", compliance: true },
  { id: "D-006", company: "TransEurope GmbH", truck: "T-098", route: "Hamburg → Copenhagen", origin: "Hamburg", dest: "Copenhagen", freeUnits: 1200, unitType: "kg", departure: "Mar 11, 09:30", status: "available", price: "€710", margin: "€107", compliance: true },
  { id: "D-007", company: "LogiPrime SA", truck: "T-134", route: "Zurich → Munich", origin: "Zurich", dest: "Munich", freeUnits: 10, unitType: "pallets", departure: "Mar 12, 07:00", status: "booked", price: "€390", margin: "€59", compliance: true },
];

const AdminDispatchPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedDispatch, setSelectedDispatch] = useState<typeof adminDispatches[0] | null>(null);

  const filtered = useMemo(() => {
    return adminDispatches.filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.id.toLowerCase().includes(q) || d.route.toLowerCase().includes(q) || d.company.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const totalRevenue = adminDispatches.reduce((sum, d) => sum + parseInt(d.price.replace(/[^\d]/g, "")), 0);
  const totalMargin = adminDispatches.reduce((sum, d) => sum + parseInt(d.margin.replace(/[^\d]/g, "")), 0);
  const flaggedCount = adminDispatches.filter(d => d.status === "flagged" || !d.compliance).length;

  return (
    <AppLayout title="Dispatch Oversight" subtitle="Monitor all platform dispatches">
      {/* Admin Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: Send, label: "Total Dispatches", value: String(adminDispatches.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Package, label: "Available", value: String(adminDispatches.filter(d => d.status === "available").length), color: "text-accent", bg: "bg-accent/10" },
          { icon: CheckCircle2, label: "Booked", value: String(adminDispatches.filter(d => d.status === "booked").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Platform Revenue", value: `€${totalRevenue.toLocaleString()}`, color: "text-primary", bg: "bg-primary/10" },
          { icon: AlertTriangle, label: "Flagged", value: String(flaggedCount), color: "text-destructive", bg: "bg-destructive/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Revenue by Company */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-semibold">Revenue by Company</h3>
        </div>
        <div className="space-y-2.5">
          {[
            { name: "TransEurope GmbH", value: 1510, pct: 45 },
            { name: "NordFreight AS", value: 1170, pct: 35 },
            { name: "LogiPrime SA", value: 670, pct: 20 },
          ].map(c => (
            <div key={c.name}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Building2 className="h-3 w-3" /> {c.name}
                </span>
                <span className="font-medium">€{c.value.toLocaleString()} ({c.pct}%)</span>
              </div>
              <div className="bg-secondary/50 rounded-full h-1.5 overflow-hidden">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${c.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search dispatches, companies..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-72 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0 text-xs">
              <Filter className="h-3.5 w-3.5 mr-1" /> {statusFilter || "Status"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("available")}>Available</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("booked")}>Booked</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter("flagged")}>Flagged</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Dispatch Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((d, i) => (
          <div key={d.id}
            className={`glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer ${!d.compliance ? "border-destructive/30" : ""}`}
            style={{ animationDelay: `${i * 50}ms` }}
            onClick={() => setSelectedDispatch(d)}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-primary font-semibold">{d.id}</span>
              <div className="flex items-center gap-1.5">
                {!d.compliance && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
                <StatusBadge status={d.status} />
              </div>
            </div>

            {/* Company badge */}
            <div className="flex items-center gap-1.5 mb-2.5">
              <Building2 className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] font-medium text-muted-foreground">{d.company}</span>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <div className="w-px h-4 bg-border/40" />
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold">{d.origin}</p>
                <p className="text-xs font-semibold mt-1.5">{d.dest}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">{d.price}</p>
                <p className="text-[10px] text-accent font-medium">Margin: {d.margin}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{d.freeUnits} {d.unitType}</p>
                <p>Capacity</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{d.truck}</p>
                <p>Truck</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                <p className="font-medium text-foreground">{d.departure.split(", ")[1]}</p>
                <p>{d.departure.split(", ")[0]}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Sheet */}
      <Sheet open={!!selectedDispatch} onOpenChange={() => setSelectedDispatch(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedDispatch && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <SheetTitle className="text-base font-display flex items-center gap-2">
                  {selectedDispatch.id}
                  <StatusBadge status={selectedDispatch.status} />
                </SheetTitle>
                <SheetDescription className="flex items-center gap-1.5">
                  <Building2 className="h-3 w-3" /> {selectedDispatch.company}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4 pb-4">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Route", value: selectedDispatch.route },
                    { label: "Price", value: selectedDispatch.price },
                    { label: "Margin", value: selectedDispatch.margin },
                    { label: "Truck", value: selectedDispatch.truck },
                    { label: "Capacity", value: `${selectedDispatch.freeUnits} ${selectedDispatch.unitType}` },
                    { label: "Departure", value: selectedDispatch.departure },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
                <div className={`rounded-xl p-3 text-xs flex items-center gap-2 ${selectedDispatch.compliance ? "bg-accent/10" : "bg-destructive/10"}`}>
                  {selectedDispatch.compliance ? (
                    <><ShieldCheck className="h-4 w-4 text-accent" /><span className="text-accent font-medium">Compliance verified ✓</span></>
                  ) : (
                    <><AlertTriangle className="h-4 w-4 text-destructive" /><span className="text-destructive font-medium">Compliance issue — review required</span></>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {!selectedDispatch.compliance && (
                    <Button size="sm" className="text-xs" onClick={() => { toast.success("Dispatch approved"); setSelectedDispatch(null); }}>
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="text-xs border-destructive/30 text-destructive" onClick={() => { toast.warning("Dispatch suspended"); setSelectedDispatch(null); }}>
                    <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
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

/* ─── Standard Dispatch (non-admin) ─── */
const StandardDispatchPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dispatches, setDispatches] = useState([
    { id: "D-001", truck: "T-045", route: "Amsterdam → Berlin", origin: "Amsterdam", dest: "Berlin", freeUnits: 12, unitType: "pallets", departure: "Mar 9, 08:00", status: "available", price: "€480" },
    { id: "D-002", truck: "T-089", route: "Paris → London", origin: "Paris", dest: "London", freeUnits: 800, unitType: "kg", departure: "Mar 9, 14:30", status: "booked", price: "€650" },
    { id: "D-003", truck: "T-112", route: "Madrid → Lisbon", origin: "Madrid", dest: "Lisbon", freeUnits: 6, unitType: "pallets", departure: "Mar 10, 06:00", status: "available", price: "€320" },
    { id: "D-004", truck: "T-023", route: "Rome → Milan", origin: "Rome", dest: "Milan", freeUnits: 4.5, unitType: "m³", departure: "Mar 10, 10:00", status: "closed", price: "€280" },
    { id: "D-005", truck: "T-067", route: "Vienna → Prague", origin: "Vienna", dest: "Prague", freeUnits: 18, unitType: "pallets", departure: "Mar 11, 07:00", status: "available", price: "€520" },
    { id: "D-006", truck: "T-098", route: "Hamburg → Copenhagen", origin: "Hamburg", dest: "Copenhagen", freeUnits: 1200, unitType: "kg", departure: "Mar 11, 09:30", status: "available", price: "€710" },
  ]);

  const filtered = useMemo(() => {
    return dispatches.filter((d) => {
      const matchesSearch = !search || d.id.toLowerCase().includes(search.toLowerCase()) || d.route.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [dispatches, search, statusFilter]);

  const handleBook = (id: string) => {
    setDispatches((prev) => prev.map((d) => d.id === id ? { ...d, status: "booked" } : d));
    toast.success(`Space ${id} booked successfully!`);
  };

  return (
    <AppLayout title="Dispatch" subtitle="Publish & manage truck capacity">
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Send, label: "Total Slots", value: String(dispatches.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Package, label: "Available", value: String(dispatches.filter(d => d.status === "available").length), color: "text-accent", bg: "bg-accent/10" },
          { icon: Truck, label: "Booked", value: String(dispatches.filter(d => d.status === "booked").length), color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: "€3.2K", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-1.5 rounded-lg ${bg} mb-1`}><Icon className={`h-3.5 w-3.5 ${color}`} /></div>
            <p className="text-lg font-bold">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search dispatches..." className="pl-9 bg-secondary/50 border-border/30 w-full sm:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
                <Filter className="h-4 w-4 mr-1" /> {statusFilter || "Filter"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("available")}>Available</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("booked")}>Booked</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("closed")}>Closed</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <PublishSpaceModal />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((d, i) => (
          <div key={d.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-primary font-semibold">{d.id}</span>
              <StatusBadge status={d.status} />
            </div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex flex-col items-center"><div className="h-2 w-2 rounded-full bg-accent" /><div className="w-px h-4 bg-border/40" /><div className="h-2 w-2 rounded-full bg-primary" /></div>
              <div className="flex-1"><p className="text-xs font-semibold">{d.origin}</p><p className="text-xs font-semibold mt-1.5">{d.dest}</p></div>
              <div className="text-right"><p className="text-lg font-bold text-primary">{d.price}</p></div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground mb-3">
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{d.freeUnits} {d.unitType}</p><p>Capacity</p></div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{d.truck}</p><p>Truck</p></div>
              <div className="bg-secondary/50 rounded-lg p-1.5 text-center"><p className="font-medium text-foreground">{d.departure.split(", ")[1]}</p><p>{d.departure.split(", ")[0]}</p></div>
            </div>
            {d.status === "available" && (
              <Button size="sm" className="w-full gradient-primary text-primary-foreground text-xs h-8" onClick={() => handleBook(d.id)}>Book Space</Button>
            )}
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

const DispatchPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminDispatchPage />;
  return <StandardDispatchPage />;
};

export default DispatchPage;
