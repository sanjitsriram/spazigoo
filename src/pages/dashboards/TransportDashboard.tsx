import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { LiveTrackingMap } from "@/components/LiveTrackingMap";
import { useLiveDriverLocations } from "@/hooks/useLiveDriverLocations";
import { CarrierScoreBadge } from "@/components/CarrierScoreBadge";
import {
  Truck, Users, Send, DollarSign, MapPin, TrendingUp,
  Package, CheckCircle2, Clock, Fuel, BarChart3, Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PublishSpaceModal } from "@/components/PublishSpaceModal";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const TransportDashboard = () => {
  const { user } = useAuth();
  const { locations: driverLocations, driverNames } = useLiveDriverLocations();
  const [trucks, setTrucks] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loads, setLoads] = useState<any[]>([]);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [carrierScore, setCarrierScore] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const uid = user!.id;
      const [t, d, l, s, b, scoreRes] = await Promise.all([
        supabase.from("trucks").select("*").eq("company_id", uid),
        supabase.from("drivers").select("*").eq("company_id", uid),
        supabase.from("loads").select("*").eq("company_id", uid),
        supabase.from("free_spaces").select("*").eq("company_id", uid),
        supabase.from("bookings").select("*").eq("transport_company_id", uid),
        supabase.from("carrier_scores").select("*").eq("company_id", uid).maybeSingle(),
      ]);
      if (t.error || d.error || l.error || s.error || b.error) {
        toast.error("Failed to load some data. Please refresh.");
      }
      setTrucks(t.data || []);
      setDrivers(d.data || []);
      setLoads(l.data || []);
      setSpaces(s.data || []);
      setBookings(b.data || []);
      setCarrierScore(scoreRes.data);
    } catch (err) {
      console.error("Transport dashboard fetch error:", err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleBookingAction = async (bookingId: string, action: "confirmed" | "rejected") => {
    const { error } = await supabase.from("bookings").update({
      status: action,
      ...(action === "confirmed" ? { confirmed_at: new Date().toISOString() } : { rejected_at: new Date().toISOString() }),
    }).eq("id", bookingId);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`Booking ${action}`);
      fetchData();
    }
  };

  const activeTrucks = trucks.filter(t => t.status === "available" || t.status === "active");
  const activeLoads = loads.filter(l => !["delivered", "invoiced", "draft"].includes(l.status));
  const pendingBookings = bookings.filter(b => b.status === "pending");
  const revenue = loads.reduce((s, l) => s + (Number(l.rate) || 0), 0);


  return (
    <AppLayout title="Dashboard" subtitle="Fleet & capacity overview">
      {/* Hero Map */}
      <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in">
        <div className="relative">
          {driverLocations.length > 0 ? (
            <LiveTrackingMap driverLocations={driverLocations} driverNames={driverNames} className="h-[200px] md:h-[240px]" />
          ) : (
            <div className="h-[200px] md:h-[240px] bg-secondary/30 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">No active driver locations</p>
            </div>
          )}
          <div className="absolute top-3 left-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <Truck className="h-3.5 w-3.5 text-primary" />
            {driverLocations.length} live · {activeTrucks.length} available
          </div>
          <div className="absolute top-3 right-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <TrendingUp className="h-3.5 w-3.5 text-accent" />
            €{(revenue / 1000).toFixed(1)}K
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Live Fleet Tracking</p>
              <p className="text-xs text-muted-foreground">{trucks.length} trucks · {activeTrucks.length} available</p>
            </div>
            <PublishSpaceModal />
          </div>
        </div>
      </div>

      {/* Bento Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-5">
        {[
          { icon: Truck, label: "Trucks", value: String(trucks.length), sub: `${activeTrucks.length} available`, color: "text-primary", bg: "bg-primary/10" },
          { icon: Users, label: "Drivers", value: String(drivers.length), sub: `${drivers.filter(d => d.status === "active").length} active`, color: "text-accent", bg: "bg-accent/10" },
          { icon: Send, label: "Free Spaces", value: String(spaces.filter(s => s.status === "available").length), sub: `${spaces.length} total`, color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: `€${(revenue / 1000).toFixed(1)}K`, sub: `${loads.length} loads`, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, sub, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center justify-center text-center animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <p className={`text-[9px] font-medium ${color}`}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Carrier Reliability Score */}
      {carrierScore && (
        <div className="mb-5 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">My Reliability Score</h3>
          </div>
          <CarrierScoreBadge score={carrierScore} />
        </div>
      )}

      {/* Pending Bookings */}
      {pendingBookings.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in border-warning/20">
          <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-warning animate-pulse" />
              <h3 className="text-sm font-semibold">{pendingBookings.length} Pending Booking{pendingBookings.length > 1 ? "s" : ""}</h3>
            </div>
            <span className="text-[10px] text-muted-foreground">Requires action</span>
          </div>
          <div className="divide-y divide-border/10">
            {pendingBookings.map((b) => (
              <div key={b.id} className="px-4 py-3 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                  <Package className="h-4 w-4 text-warning" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{b.pickup_city} → {b.delivery_city}</p>
                  <p className="text-[10px] text-muted-foreground">{b.cargo_description || "No description"} · {b.weight_kg || 0} kg</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className="text-sm font-bold">€{b.offered_price || 0}</span>
                  <div className="flex gap-1">
                    <Button size="sm" className="gradient-primary text-primary-foreground text-[10px] h-6 px-2" onClick={() => handleBookingAction(b.id, "confirmed")}>
                      Accept
                    </Button>
                    <Button size="sm" variant="outline" className="text-[10px] h-6 px-2 border-border/30" onClick={() => handleBookingAction(b.id, "rejected")}>
                      Decline
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fleet Cards */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">My Fleet</h3>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{trucks.length} trucks</span>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : trucks.length === 0 ? (
          <div className="glass rounded-xl p-8 text-center">
            <Truck className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No trucks yet — add them in My Fleet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {trucks.slice(0, 6).map((t, i) => {
              const driver = drivers.find(d => d.id === t.assigned_driver_id);
              const truckLoads = loads.filter(l => l.truck_id === t.id && !["delivered", "invoiced"].includes(l.status));
              const usedKg = truckLoads.reduce((s: number, l: any) => s + (Number(l.weight_kg) || 0), 0);
              const capPct = t.capacity_kg ? Math.round((usedKg / Number(t.capacity_kg)) * 100) : 0;
              return (
                <div key={t.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${t.status === "available" ? "gradient-primary" : "bg-secondary"}`}>
                        <Truck className={`h-4 w-4 ${t.status === "available" ? "text-primary-foreground" : "text-muted-foreground"}`} />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{t.plate_number}</p>
                        <p className="text-[10px] text-muted-foreground">{t.truck_type}</p>
                      </div>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Driver</span>
                      <span className="font-medium">{driver?.full_name || "Unassigned"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Active Loads</span>
                      <span className="font-medium">{truckLoads.length}</span>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-muted-foreground">Capacity Used</span>
                        <span className="font-medium">{usedKg} / {t.capacity_kg || 0} kg</span>
                      </div>
                      <Progress value={Math.min(capPct, 100)} className="h-1.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmed Bookings */}
      {bookings.filter(b => b.status === "confirmed").length > 0 && (
        <div className="glass rounded-2xl overflow-hidden animate-fade-in">
          <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Confirmed Bookings</h3>
            <span className="text-[10px] bg-accent/10 text-accent px-2 py-0.5 rounded-full font-medium">
              {bookings.filter(b => b.status === "confirmed").length} confirmed
            </span>
          </div>
          <div className="divide-y divide-border/10">
            {bookings.filter(b => b.status === "confirmed").map((b) => (
              <div key={b.id} className="px-4 py-3 flex items-center gap-3 hover:bg-secondary/20 transition-colors">
                <div className="h-8 w-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium">{b.pickup_city} → {b.delivery_city}</p>
                  <p className="text-[10px] text-muted-foreground">{b.cargo_description || "—"} · {b.weight_kg || 0} kg</p>
                </div>
                <span className="text-sm font-bold shrink-0">€{b.offered_price || 0}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default TransportDashboard;
