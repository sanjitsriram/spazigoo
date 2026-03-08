import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  MapPin, ArrowRight, Search, Route, Package, Truck, Gauge,
  TrendingUp, TrendingDown, Star, Calendar, ChevronDown, ChevronUp,
  BarChart3, Repeat, Clock, DollarSign, Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";

interface RouteData {
  id: string;
  origin: string;
  destination: string;
  count: number;
  carriersCount: number;
  totalSpent: number;
  avgCost: number;
  minCost: number;
  maxCost: number;
  status: "active" | "completed" | "inactive";
  lastShipped: string | null;
  firstShipped: string | null;
  frequency: number; // shipments per month
  carriers: { id: string; name: string; bookings: number; avgPrice: number; rating: number | null }[];
  bookings: any[];
  costTrend: number; // % change between last two bookings
}

const MSMERoutesPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});
  const [companyRatings, setCompanyRatings] = useState<Record<string, number>>({});
  const [expandedRoute, setExpandedRoute] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"frequency" | "spent" | "recent">("recent");

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const [bookingsRes, profilesRes, reviewsRes] = await Promise.all([
        supabase.from("bookings").select("*").eq("business_id", user.id).order("created_at", { ascending: false }),
        supabase.from("profiles").select("user_id, full_name"),
        supabase.from("reviews").select("transport_company_id, rating"),
      ]);
      setBookings(bookingsRes.data || []);

      const names: Record<string, string> = {};
      (profilesRes.data || []).forEach((p: any) => { names[p.user_id] = p.full_name || "Transport Co."; });
      setCompanyNames(names);

      // Aggregate ratings per company
      const ratingsMap: Record<string, { sum: number; count: number }> = {};
      (reviewsRes.data || []).forEach((r: any) => {
        if (!ratingsMap[r.transport_company_id]) ratingsMap[r.transport_company_id] = { sum: 0, count: 0 };
        ratingsMap[r.transport_company_id].sum += r.rating;
        ratingsMap[r.transport_company_id].count++;
      });
      const ratings: Record<string, number> = {};
      Object.entries(ratingsMap).forEach(([id, v]) => { ratings[id] = v.sum / v.count; });
      setCompanyRatings(ratings);

      setLoading(false);
    };
    load();
  }, [user]);

  // Build rich route objects
  const routes: RouteData[] = useMemo(() => {
    const map: Record<string, {
      origin: string; destination: string;
      bookings: any[]; carriers: Map<string, any[]>;
      prices: number[]; dates: string[];
    }> = {};

    bookings.forEach(b => {
      const key = `${b.pickup_city || "?"}-${b.delivery_city || "?"}`;
      if (!map[key]) map[key] = {
        origin: b.pickup_city || "?", destination: b.delivery_city || "?",
        bookings: [], carriers: new Map(), prices: [], dates: [],
      };
      map[key].bookings.push(b);
      const price = Number(b.offered_price) || 0;
      if (price > 0) map[key].prices.push(price);
      map[key].dates.push(b.created_at);

      if (!map[key].carriers.has(b.transport_company_id)) {
        map[key].carriers.set(b.transport_company_id, []);
      }
      map[key].carriers.get(b.transport_company_id)!.push(b);
    });

    return Object.entries(map).map(([id, v]) => {
      const sortedDates = v.dates.sort();
      const firstDate = sortedDates[0];
      const lastDate = sortedDates[sortedDates.length - 1];
      const monthSpan = Math.max(1, (new Date(lastDate).getTime() - new Date(firstDate).getTime()) / (1000 * 60 * 60 * 24 * 30));
      const totalSpent = v.prices.reduce((s, p) => s + p, 0);

      // Cost trend: compare avg of last 2 vs prev 2
      let costTrend = 0;
      if (v.prices.length >= 4) {
        const recent = (v.prices[0] + v.prices[1]) / 2;
        const prev = (v.prices[2] + v.prices[3]) / 2;
        costTrend = prev > 0 ? ((recent - prev) / prev) * 100 : 0;
      }

      const carriers = Array.from(v.carriers.entries()).map(([cId, cBookings]) => ({
        id: cId,
        name: companyNames[cId] || "Transport Co.",
        bookings: cBookings.length,
        avgPrice: cBookings.reduce((s: number, b: any) => s + (Number(b.offered_price) || 0), 0) / cBookings.length,
        rating: companyRatings[cId] || null,
      })).sort((a, b) => b.bookings - a.bookings);

      const statuses = v.bookings.map(b => b.status);

      return {
        id,
        origin: v.origin,
        destination: v.destination,
        count: v.bookings.length,
        carriersCount: v.carriers.size,
        totalSpent,
        avgCost: v.prices.length > 0 ? totalSpent / v.prices.length : 0,
        minCost: v.prices.length > 0 ? Math.min(...v.prices) : 0,
        maxCost: v.prices.length > 0 ? Math.max(...v.prices) : 0,
        status: statuses.some(s => s === "confirmed" || s === "pending") ? "active" as const : statuses.some(s => s === "delivered") ? "completed" as const : "inactive" as const,
        lastShipped: lastDate,
        firstShipped: firstDate,
        frequency: v.bookings.length / monthSpan,
        carriers,
        bookings: v.bookings,
        costTrend,
      };
    });
  }, [bookings, companyNames, companyRatings]);

  // Filter & sort
  const filtered = useMemo(() => {
    let result = routes.filter(r => {
      const q = search.toLowerCase();
      const matchesSearch = !search || r.origin.toLowerCase().includes(q) || r.destination.toLowerCase().includes(q);
      const matchesTab = tab === "all" || r.status === tab;
      return matchesSearch && matchesTab;
    });

    if (sortBy === "frequency") result.sort((a, b) => b.frequency - a.frequency);
    else if (sortBy === "spent") result.sort((a, b) => b.totalSpent - a.totalSpent);
    else result.sort((a, b) => (b.lastShipped || "").localeCompare(a.lastShipped || ""));

    return result;
  }, [routes, search, tab, sortBy]);

  const totalSpent = routes.reduce((s, r) => s + r.totalSpent, 0);
  const avgCostPerShipment = bookings.length > 0 ? totalSpent / bookings.length : 0;
  const topLane = routes.length > 0 ? [...routes].sort((a, b) => b.count - a.count)[0] : null;

  const getTimeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 30) return `${days}d ago`;
    return `${Math.floor(days / 30)}mo ago`;
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`h-3 w-3 ${s <= Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/30"}`} />
      ))}
      <span className="text-[10px] text-muted-foreground ml-1">{rating.toFixed(1)}</span>
    </div>
  );

  return (
    <AppLayout title="My Routes" subtitle="Lane analytics & shipping history">
      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Route, label: "Trade Lanes", value: String(routes.length), color: "text-primary", bg: "bg-primary/10" },
          { icon: Package, label: "Shipments", value: String(bookings.length), color: "text-accent", bg: "bg-accent/10" },
          { icon: DollarSign, label: "Avg Cost", value: `€${Math.round(avgCostPerShipment).toLocaleString()}`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Repeat, label: "Most Used", value: topLane ? `${topLane.origin.slice(0, 3)}→${topLane.destination.slice(0, 3)}` : "—", color: "text-accent", bg: "bg-accent/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{loading ? "—" : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
        <Tabs value={tab} onValueChange={setTab} className="w-full sm:w-auto">
          <TabsList className="bg-secondary/50 h-8">
            <TabsTrigger value="all" className="text-xs h-6">All ({routes.length})</TabsTrigger>
            <TabsTrigger value="active" className="text-xs h-6">Active ({routes.filter(r => r.status === "active").length})</TabsTrigger>
            <TabsTrigger value="completed" className="text-xs h-6">Completed ({routes.filter(r => r.status === "completed").length})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search lanes..." className="pl-9 bg-secondary/50 border-border/30 w-full md:w-56 h-8 text-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1">
            {(["recent", "frequency", "spent"] as const).map(s => (
              <Button key={s} size="sm" variant={sortBy === s ? "default" : "outline"} className="text-[10px] h-7 px-2" onClick={() => setSortBy(s)}>
                {s === "recent" ? "Recent" : s === "frequency" ? "Frequent" : "Spend"}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Route className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No routes yet</p>
          <p className="text-xs text-muted-foreground mt-1">Book spaces from the marketplace to see your lane analytics here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((route, i) => {
            const isExpanded = expandedRoute === route.id;
            return (
              <div key={route.id} className="glass rounded-xl overflow-hidden animate-fade-in transition-all" style={{ animationDelay: `${i * 50}ms` }}>
                {/* Route Header */}
                <div
                  className="p-4 cursor-pointer hover:bg-secondary/20 transition-colors"
                  onClick={() => setExpandedRoute(isExpanded ? null : route.id)}
                >
                  <div className="flex items-center gap-4">
                    {/* Route visual */}
                    <div className="flex flex-col items-center shrink-0">
                      <div className="h-8 w-8 rounded-lg bg-accent/10 flex items-center justify-center">
                        <MapPin className="h-4 w-4 text-accent" />
                      </div>
                      <div className="w-px h-4 bg-border/50" />
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <MapPin className="h-4 w-4 text-primary" />
                      </div>
                    </div>

                    {/* Route info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          {route.origin.slice(0, 3).toUpperCase()}→{route.destination.slice(0, 3).toUpperCase()}
                        </span>
                        <StatusBadge status={route.status} />
                        {route.frequency >= 2 && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                            ⚡ Frequent
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold">{route.origin} → {route.destination}</p>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Package className="h-3 w-3" />{route.count} shipments</span>
                        <span className="flex items-center gap-1"><Truck className="h-3 w-3" />{route.carriersCount} carriers</span>
                        {route.lastShipped && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{getTimeAgo(route.lastShipped)}</span>}
                      </div>
                    </div>

                    {/* Cost summary */}
                    <div className="text-right shrink-0 hidden sm:block">
                      <p className="text-sm font-bold text-primary">€{route.totalSpent.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground">avg €{Math.round(route.avgCost).toLocaleString()}/shipment</p>
                      {route.costTrend !== 0 && (
                        <div className={`flex items-center justify-end gap-0.5 text-[10px] ${route.costTrend > 0 ? "text-destructive" : "text-green-500"}`}>
                          {route.costTrend > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {Math.abs(route.costTrend).toFixed(0)}%
                        </div>
                      )}
                    </div>

                    {/* Expand arrow */}
                    <div className="shrink-0">
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </div>

                  {/* Mobile cost row */}
                  <div className="flex items-center justify-between sm:hidden mt-3 pt-2 border-t border-border/20">
                    <span className="text-sm font-bold text-primary">€{route.totalSpent.toLocaleString()}</span>
                    <span className="text-[10px] text-muted-foreground">avg €{Math.round(route.avgCost).toLocaleString()}/shipment</span>
                    {route.costTrend !== 0 && (
                      <span className={`flex items-center gap-0.5 text-[10px] ${route.costTrend > 0 ? "text-destructive" : "text-green-500"}`}>
                        {route.costTrend > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {Math.abs(route.costTrend).toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-border/20 bg-secondary/10 p-4 space-y-4 animate-fade-in">
                    {/* Price range bar */}
                    <div>
                      <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                        <BarChart3 className="h-3.5 w-3.5 text-primary" /> Price Range
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-green-500 font-mono">€{route.minCost.toLocaleString()}</span>
                        <div className="flex-1 h-2 bg-secondary/50 rounded-full overflow-hidden relative">
                          <div
                            className="absolute h-full bg-gradient-to-r from-green-500 via-primary to-destructive rounded-full"
                            style={{ left: "0%", width: "100%" }}
                          />
                          {route.maxCost > route.minCost && (
                            <div
                              className="absolute h-4 w-0.5 bg-foreground -top-1 rounded-full"
                              style={{ left: `${((route.avgCost - route.minCost) / (route.maxCost - route.minCost)) * 100}%` }}
                              title={`Avg: €${Math.round(route.avgCost)}`}
                            />
                          )}
                        </div>
                        <span className="text-xs text-destructive font-mono">€{route.maxCost.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Carrier breakdown */}
                    <div>
                      <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 text-primary" /> Carrier Performance
                      </p>
                      <div className="space-y-2">
                        {route.carriers.map(carrier => (
                          <div key={carrier.id} className="bg-background/50 rounded-lg p-3 flex items-center justify-between">
                            <div>
                              <p className="text-xs font-semibold">{carrier.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-muted-foreground">{carrier.bookings} bookings</span>
                                {carrier.rating && renderStars(carrier.rating)}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-primary">€{Math.round(carrier.avgPrice).toLocaleString()}</p>
                              <p className="text-[10px] text-muted-foreground">avg/shipment</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent bookings timeline */}
                    <div>
                      <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary" /> Recent Shipments
                      </p>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {route.bookings.slice(0, 5).map(b => (
                          <div key={b.id} className="flex items-center justify-between text-[10px] bg-background/50 rounded-lg px-3 py-2">
                            <div className="flex items-center gap-2">
                              <StatusBadge status={b.status} />
                              <span className="text-muted-foreground">{new Date(b.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-muted-foreground">{b.weight_kg || 0}kg · {b.pallet_count || 0}p</span>
                              <span className="font-bold text-primary">€{Number(b.offered_price || 0).toLocaleString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quick action */}
                    <Button size="sm" className="w-full gradient-primary text-primary-foreground text-xs" onClick={() => toast.info("Navigate to marketplace to rebook this lane")}>
                      <Repeat className="h-3.5 w-3.5 mr-1.5" /> Book this lane again
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
};

export default MSMERoutesPage;
