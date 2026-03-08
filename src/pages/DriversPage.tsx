import { useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import {
  Star, Phone, Search, Filter, Users, Activity, Award, MapPin,
  ShieldCheck, ShieldAlert, UserCheck, UserX, Building2, Truck,
  MoreVertical, Ban, CheckCircle2, Eye, TrendingUp, Mail,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

/* ─── Admin Users Data ─── */
const allUsers = [
  { name: "TransEurope GmbH", email: "ops@transeurope.de", role: "transport_company", status: "active", joined: "2026-03-07", verified: true, drivers: 42, trucks: 35, orders: 1284, revenue: "€482K", rating: 4.8, lastActive: "2h ago" },
  { name: "FastGoods Ltd", email: "info@fastgoods.co.uk", role: "business", status: "active", joined: "2026-03-07", verified: true, drivers: 0, trucks: 0, orders: 567, revenue: "€215K", rating: 4.6, lastActive: "15m ago" },
  { name: "Marco Rossi", email: "marco@driver.it", role: "driver", status: "pending", joined: "2026-03-06", verified: false, drivers: 0, trucks: 0, orders: 87, revenue: "€34K", rating: 4.5, lastActive: "1d ago" },
  { name: "NordFreight AS", email: "dispatch@nordfreight.no", role: "transport_company", status: "active", joined: "2026-03-06", verified: true, drivers: 68, trucks: 52, orders: 2103, revenue: "€891K", rating: 4.9, lastActive: "5m ago" },
  { name: "Elena Müller", email: "elena.m@driver.de", role: "driver", status: "suspended", joined: "2026-03-05", verified: true, drivers: 0, trucks: 0, orders: 34, revenue: "€12K", rating: 3.8, lastActive: "3d ago" },
  { name: "Erik Müller", email: "erik@transeurope.de", role: "driver", status: "active", joined: "2026-02-28", verified: true, drivers: 0, trucks: 0, orders: 142, revenue: "€48K", rating: 4.8, lastActive: "30m ago" },
  { name: "Sophie Martin", email: "sophie@carrier.fr", role: "driver", status: "active", joined: "2026-02-25", verified: true, drivers: 0, trucks: 0, orders: 198, revenue: "€67K", rating: 4.9, lastActive: "1h ago" },
  { name: "LogiPrime SA", email: "admin@logiprime.ch", role: "transport_company", status: "active", joined: "2026-02-20", verified: true, drivers: 24, trucks: 18, orders: 856, revenue: "€345K", rating: 4.7, lastActive: "10m ago" },
  { name: "ShipFast BV", email: "hello@shipfast.nl", role: "business", status: "active", joined: "2026-02-15", verified: true, drivers: 0, trucks: 0, orders: 423, revenue: "€178K", rating: 4.4, lastActive: "45m ago" },
  { name: "Carlos Garcia", email: "carlos@freelance.es", role: "driver", status: "active", joined: "2026-02-10", verified: false, drivers: 0, trucks: 0, orders: 87, revenue: "€29K", rating: 4.5, lastActive: "2h ago" },
];

const roleColors: Record<string, string> = {
  transport_company: "bg-primary/10 text-primary",
  business: "bg-accent/10 text-accent",
  driver: "bg-warning/10 text-warning",
  admin: "bg-destructive/10 text-destructive",
};

const roleIcons: Record<string, any> = {
  transport_company: Building2,
  business: Truck,
  driver: Users,
  admin: ShieldCheck,
};

/* ─── Admin Users Page ─── */
const AdminUsersPage = () => {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<typeof allUsers[0] | null>(null);

  const filtered = useMemo(() => {
    return allUsers.filter((u) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesRole = !roleFilter || u.role === roleFilter;
      const matchesStatus = !statusFilter || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [search, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: allUsers.length,
    active: allUsers.filter(u => u.status === "active").length,
    pending: allUsers.filter(u => u.status === "pending").length,
    suspended: allUsers.filter(u => u.status === "suspended").length,
    unverified: allUsers.filter(u => !u.verified).length,
    transportCos: allUsers.filter(u => u.role === "transport_company").length,
    businesses: allUsers.filter(u => u.role === "business").length,
    drivers: allUsers.filter(u => u.role === "driver").length,
  }), []);

  const handleAction = (user: typeof allUsers[0], action: string) => {
    switch (action) {
      case "verify": toast.success(`✅ ${user.name} verified`); break;
      case "suspend": toast.warning(`⚠️ ${user.name} suspended`); break;
      case "activate": toast.success(`✅ ${user.name} activated`); break;
      case "email": toast.info(`📧 Email sent to ${user.email}`); break;
      default: toast.info(`${action} for ${user.name}`);
    }
  };

  return (
    <AppLayout title="User Management" subtitle="Platform users & verification">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mb-5">
        {[
          { icon: Users, label: "Total Users", value: stats.total, color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Active", value: stats.active, color: "text-accent", bg: "bg-accent/10" },
          { icon: UserCheck, label: "Pending", value: stats.pending, color: "text-warning", bg: "bg-warning/10" },
          { icon: ShieldAlert, label: "Unverified", value: stats.unverified, color: "text-destructive", bg: "bg-destructive/10" },
          { icon: Ban, label: "Suspended", value: stats.suspended, color: "text-destructive", bg: "bg-destructive/10" },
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

      {/* Role Distribution */}
      <div className="glass rounded-xl p-4 mb-5 animate-fade-in">
        <h3 className="text-xs font-semibold mb-3">User Distribution</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Transport Companies", count: stats.transportCos, icon: Building2, pct: Math.round((stats.transportCos / stats.total) * 100), color: "bg-primary" },
            { label: "Businesses", count: stats.businesses, icon: Truck, pct: Math.round((stats.businesses / stats.total) * 100), color: "bg-accent" },
            { label: "Drivers", count: stats.drivers, icon: Users, pct: Math.round((stats.drivers / stats.total) * 100), color: "bg-warning" },
          ].map(({ label, count, icon: Icon, pct, color }) => (
            <div key={label} className="bg-secondary/30 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground">{label}</span>
              </div>
              <div className="flex items-end justify-between">
                <span className="text-lg font-bold">{count}</span>
                <span className="text-[10px] text-muted-foreground">{pct}%</span>
              </div>
              <div className="bg-secondary/50 rounded-full h-1.5 mt-1.5 overflow-hidden">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground text-xs">
                <Filter className="h-3.5 w-3.5 mr-1" /> {roleFilter ? roleFilter.replace("_", " ") : "Role"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setRoleFilter(null)}>All Roles</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("transport_company")}>Transport Company</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("business")}>Business</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setRoleFilter("driver")}>Driver</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground text-xs">
                {statusFilter || "Status"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("pending")}>Pending</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("suspended")}>Suspended</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No users found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setRoleFilter(null); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      {/* User Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((user, i) => {
          const RoleIcon = roleIcons[user.role] || Users;
          return (
            <div key={user.email} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 40}ms` }}
              onClick={() => setSelectedUser(user)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                      {user.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    {user.verified && (
                      <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-accent flex items-center justify-center">
                        <CheckCircle2 className="h-2.5 w-2.5 text-accent-foreground" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{user.name}</h3>
                    <p className="text-[10px] text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={e => e.stopPropagation()}>
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}>
                      <Eye className="h-3.5 w-3.5 mr-2" /> View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAction(user, "email"); }}>
                      <Mail className="h-3.5 w-3.5 mr-2" /> Send Email
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {!user.verified && (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAction(user, "verify"); }}>
                        <ShieldCheck className="h-3.5 w-3.5 mr-2" /> Verify
                      </DropdownMenuItem>
                    )}
                    {user.status === "active" ? (
                      <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); handleAction(user, "suspend"); }}>
                        <Ban className="h-3.5 w-3.5 mr-2" /> Suspend
                      </DropdownMenuItem>
                    ) : user.status === "suspended" ? (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAction(user, "activate"); }}>
                        <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Reactivate
                      </DropdownMenuItem>
                    ) : null}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize flex items-center gap-1 ${roleColors[user.role]}`}>
                  <RoleIcon className="h-2.5 w-2.5" />
                  {user.role.replace("_", " ")}
                </span>
                <StatusBadge status={user.status} />
                {!user.verified && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">Unverified</span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <p className="font-bold text-sm">{user.orders}</p>
                  <p className="text-muted-foreground">Orders</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <p className="font-bold text-sm">{user.revenue}</p>
                  <p className="text-muted-foreground">Revenue</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-2 text-center">
                  <div className="flex items-center justify-center gap-0.5">
                    <Star className="h-3 w-3 text-warning fill-warning" />
                    <span className="font-bold text-sm">{user.rating}</span>
                  </div>
                  <p className="text-muted-foreground">Rating</p>
                </div>
              </div>

              {(user.drivers > 0 || user.trucks > 0) && (
                <div className="flex items-center gap-3 mt-2.5 pt-2.5 border-t border-border/20 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {user.drivers} drivers</span>
                  <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> {user.trucks} trucks</span>
                </div>
              )}

              <div className="mt-2 text-[9px] text-muted-foreground text-right">
                Active {user.lastActive}
              </div>
            </div>
          );
        })}
      </div>

      {/* User Detail Sheet */}
      <Sheet open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedUser && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="h-14 w-14 rounded-xl gradient-primary flex items-center justify-center text-lg font-bold text-primary-foreground">
                      {selectedUser.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    {selectedUser.verified && (
                      <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-accent flex items-center justify-center ring-2 ring-background">
                        <CheckCircle2 className="h-3 w-3 text-accent-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <SheetTitle className="text-base">{selectedUser.name}</SheetTitle>
                    <SheetDescription className="text-xs">{selectedUser.email}</SheetDescription>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${roleColors[selectedUser.role]}`}>
                        {selectedUser.role.replace("_", " ")}
                      </span>
                      <StatusBadge status={selectedUser.status} />
                    </div>
                  </div>
                </div>
              </SheetHeader>

              <div className="grid grid-cols-2 gap-2.5 mt-4">
                {[
                  { label: "Orders", value: selectedUser.orders.toLocaleString(), color: "text-primary" },
                  { label: "Revenue", value: selectedUser.revenue, color: "text-accent" },
                  { label: "Rating", value: String(selectedUser.rating), color: "text-warning" },
                  { label: "Joined", value: selectedUser.joined, color: "text-muted-foreground" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="glass rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                    <p className={`text-sm font-bold ${color}`}>{value}</p>
                  </div>
                ))}
              </div>

              {(selectedUser.drivers > 0 || selectedUser.trucks > 0) && (
                <div className="glass rounded-xl p-4 mt-4">
                  <h4 className="text-xs font-semibold mb-3">Fleet</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-secondary/30 rounded-lg p-3 text-center">
                      <Users className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-lg font-bold">{selectedUser.drivers}</p>
                      <p className="text-[10px] text-muted-foreground">Drivers</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-3 text-center">
                      <Truck className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-lg font-bold">{selectedUser.trucks}</p>
                      <p className="text-[10px] text-muted-foreground">Trucks</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 mt-4 pb-4">
                {!selectedUser.verified && (
                  <Button size="sm" className="text-xs" onClick={() => { handleAction(selectedUser, "verify"); setSelectedUser(null); }}>
                    <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Verify
                  </Button>
                )}
                <Button variant="outline" size="sm" className="text-xs border-border/30" onClick={() => handleAction(selectedUser, "email")}>
                  <Mail className="h-3.5 w-3.5 mr-1" /> Email
                </Button>
                {selectedUser.status === "active" ? (
                  <Button variant="outline" size="sm" className="text-xs border-destructive/30 text-destructive" onClick={() => { handleAction(selectedUser, "suspend"); setSelectedUser(null); }}>
                    <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
                  </Button>
                ) : selectedUser.status === "suspended" ? (
                  <Button size="sm" className="text-xs" onClick={() => { handleAction(selectedUser, "activate"); setSelectedUser(null); }}>
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Reactivate
                  </Button>
                ) : null}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
};

/* ─── Standard Drivers Page (non-admin) ─── */
const StandardDriversPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const allDrivers = [
    { name: "Erik Müller", phone: "+49 170 1234567", license: "CE", truck: "T-045", trip: "Amsterdam → Berlin", rating: 4.8, status: "active", deliveries: 142 },
    { name: "Sophie Martin", phone: "+33 6 12345678", license: "CE", truck: "T-089", trip: "Paris → London", rating: 4.9, status: "in-transit", deliveries: 198 },
    { name: "Carlos Garcia", phone: "+34 612 345678", license: "C", truck: "T-112", trip: "—", rating: 4.5, status: "idle", deliveries: 87 },
    { name: "Luca Romano", phone: "+39 320 1234567", license: "CE", truck: "T-023", trip: "Rome → Milan", rating: 4.7, status: "active", deliveries: 156 },
    { name: "Jan Novák", phone: "+420 777 123456", license: "CE", truck: "T-067", trip: "—", rating: 4.3, status: "idle", deliveries: 63 },
    { name: "Anna Jensen", phone: "+45 20 123456", license: "C", truck: "T-098", trip: "Hamburg → Copenhagen", rating: 4.6, status: "active", deliveries: 121 },
  ];

  const filtered = useMemo(() => {
    return allDrivers.filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = !search || d.name.toLowerCase().includes(q) || d.truck.toLowerCase().includes(q) || d.trip.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const activeCnt = allDrivers.filter(d => d.status === "active" || d.status === "in-transit").length;
  const avgRating = (allDrivers.reduce((sum, d) => sum + d.rating, 0) / allDrivers.length).toFixed(1);

  return (
    <AppLayout title="Drivers" subtitle="Driver profiles and assignments">
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total", value: String(allDrivers.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Activity, label: "Active", value: String(activeCnt), color: "text-accent", bg: "bg-accent/10" },
          { icon: Star, label: "Avg Rating", value: avgRating, color: "text-warning", bg: "bg-warning/10" },
          { icon: Award, label: "Top Driver", value: "SM", color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-1.5 rounded-lg ${bg} mb-1`}>
              <Icon className={`h-3.5 w-3.5 ${color}`} />
            </div>
            <p className="text-lg font-bold">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 md:flex-initial">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search drivers..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-64 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No drivers found.</p>
          <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => { setSearch(""); setStatusFilter(null); }}>Clear filters</Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((driver, i) => (
          <div key={driver.name} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {driver.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-sm font-bold">{driver.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-3 w-3 text-warning fill-warning" />
                    <span className="text-[10px] font-medium">{driver.rating}</span>
                    <span className="text-[10px] text-muted-foreground">· {driver.deliveries} trips</span>
                  </div>
                </div>
              </div>
              <StatusBadge status={driver.status} />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">License</span><span className="font-medium">{driver.license}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Truck</span><span className="font-mono text-primary">{driver.truck}</span></div>
              {driver.trip !== "—" && (
                <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Trip</span><span className="font-medium">{driver.trip}</span></div>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-border/20">
              <Button variant="outline" size="sm" className="w-full text-xs h-8 border-border/30" onClick={() => toast.success(`Calling ${driver.name}...`, { description: driver.phone })}>
                <Phone className="h-3.5 w-3.5 mr-1" /> Call Driver
              </Button>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

const DriversPage = () => {
  const { role } = useAuth();
  if (role === "admin") return <AdminUsersPage />;
  return <StandardDriversPage />;
};

export default DriversPage;
