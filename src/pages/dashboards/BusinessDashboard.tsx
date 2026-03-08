import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Package, TrendingUp, Clock, Search, MapPin, ArrowRight,
  DollarSign, CheckCircle2, Truck, Star, Eye, Filter,
  ShoppingCart, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface FreeSpaceSlot {
  id: string;
  origin_city: string;
  destination_city: string;
  available_capacity_kg: number | null;
  available_capacity_cbm: number | null;
  max_pallets: number | null;
  departure_date: string;
  equipment_type: string | null;
  price_flat: number | null;
  price_per_kg: number | null;
  currency: string | null;
  company_id: string;
  status: string;
  cargo_type: string | null;
  temperature_controlled: boolean | null;
  contact_name: string | null;
}

interface Booking {
  id: string;
  free_space_id: string;
  status: string;
  cargo_description: string | null;
  pickup_city: string | null;
  delivery_city: string | null;
  weight_kg: number | null;
  created_at: string;
  offered_price: number | null;
  currency: string | null;
}

const BusinessDashboard = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState<string | null>(null);
  const [spaces, setSpaces] = useState<FreeSpaceSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<FreeSpaceSlot | null>(null);
  const [bookingForm, setBookingForm] = useState({ cargo: "", weight: "", volume: "", notes: "" });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    const [spacesRes, bookingsRes] = await Promise.all([
      supabase.from("free_spaces").select("*").eq("status", "available"),
      supabase.from("bookings").select("*").eq("business_id", user.id),
    ]);
    setSpaces((spacesRes.data || []) as FreeSpaceSlot[]);
    setBookings((bookingsRes.data || []) as Booking[]);
    setLoading(false);
  };

  const filteredSlots = useMemo(() => {
    return spaces.filter((s) => {
      const matchesSearch = !search ||
        s.origin_city.toLowerCase().includes(search.toLowerCase()) ||
        s.destination_city.toLowerCase().includes(search.toLowerCase());
      const price = s.price_flat || 0;
      const matchesPrice = !priceFilter ||
        (priceFilter === "low" && price < 400) ||
        (priceFilter === "mid" && price >= 400 && price < 600) ||
        (priceFilter === "high" && price >= 600);
      return matchesSearch && matchesPrice;
    });
  }, [search, priceFilter, spaces]);

  const handleBook = async () => {
    if (!selectedSpace || !user) return;
    const { error } = await supabase.from("bookings").insert({
      free_space_id: selectedSpace.id,
      business_id: user.id,
      transport_company_id: selectedSpace.company_id,
      cargo_description: bookingForm.cargo,
      weight_kg: parseFloat(bookingForm.weight) || 0,
      volume_cbm: parseFloat(bookingForm.volume) || 0,
      pickup_city: selectedSpace.origin_city,
      delivery_city: selectedSpace.destination_city,
      notes: bookingForm.notes,
      offered_price: selectedSpace.price_flat,
      currency: selectedSpace.currency || "EUR",
      status: "pending",
      booked_at: new Date().toISOString(),
    });
    if (error) {
      toast.error("Booking failed: " + error.message);
    } else {
      toast.success(`Booking request sent!`, { description: `${selectedSpace.origin_city} → ${selectedSpace.destination_city}` });
      setBookingOpen(false);
      setBookingForm({ cargo: "", weight: "", volume: "", notes: "" });
      fetchData();
    }
  };

  const activeBookings = bookings.filter(b => !["cancelled", "rejected"].includes(b.status));
  const totalSpent = bookings.filter(b => b.status === "confirmed").reduce((s, b) => s + (Number(b.offered_price) || 0), 0);

  return (
    <AppLayout title="Dashboard" subtitle="Find capacity & track shipments">
      {/* Bento Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "My Bookings", value: String(activeBookings.length), sub: `${bookings.filter(b => b.status === "pending").length} pending`, color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Spent", value: `€${(totalSpent / 1000).toFixed(1)}K`, sub: "confirmed", color: "text-accent", bg: "bg-accent/10" },
          { icon: Clock, label: "Pending", value: String(bookings.filter(b => b.status === "pending").length), sub: "awaiting response", color: "text-warning", bg: "bg-warning/10" },
          { icon: ShoppingCart, label: "Available", value: String(spaces.length), sub: "spaces listed", color: "text-primary", bg: "bg-primary/10" },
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

      {/* My Active Bookings */}
      {activeBookings.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden mb-5 animate-fade-in border-primary/20">
          <div className="px-4 py-3 border-b border-border/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <h3 className="text-sm font-semibold">My Bookings</h3>
            </div>
          </div>
          <div className="divide-y divide-border/10">
            {activeBookings.slice(0, 5).map((b) => (
              <div key={b.id} className="px-4 py-3 flex items-center gap-3">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                  b.status === "confirmed" ? "bg-accent/10" : b.status === "pending" ? "bg-warning/10" : "bg-secondary"
                }`}>
                  {b.status === "confirmed" ? <CheckCircle2 className="h-4 w-4 text-accent" /> :
                   <Clock className="h-4 w-4 text-warning" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-xs truncate">{b.pickup_city} → {b.delivery_city}</p>
                  <p className="text-[10px] text-muted-foreground">{b.cargo_description || "—"} · {b.weight_kg || 0} kg</p>
                </div>
                <span className="text-sm font-bold shrink-0">€{b.offered_price || 0}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Marketplace Search */}
      <div className="mb-3 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search routes..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
              <Filter className="h-4 w-4 mr-1" /> {priceFilter ? `€${priceFilter}` : "Price"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setPriceFilter(null)}>All</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceFilter("low")}>Under €400</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceFilter("mid")}>€400 – €600</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceFilter("high")}>Over €600</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Available Space Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredSlots.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center mb-5">
          <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No available spaces found</p>
          <p className="text-xs text-muted-foreground mt-1">Transport companies haven't published any capacity yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {filteredSlots.map((s, i) => (
            <div key={s.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium capitalize">{s.equipment_type || "Standard"}</span>
                {s.temperature_controlled && <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">❄ Temp Control</span>}
              </div>

              <div className="flex items-center gap-2 mb-3">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-accent" />
                  <div className="w-px h-4 bg-border/40" />
                  <div className="h-2 w-2 rounded-full bg-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold">{s.origin_city}</p>
                  <p className="text-xs font-semibold mt-1.5">{s.destination_city}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary">€{s.price_flat || "—"}</p>
                  {s.price_per_kg && <p className="text-[10px] text-muted-foreground">€{s.price_per_kg}/kg</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground mb-3">
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{s.available_capacity_kg || 0} kg</p>
                  <p>Capacity</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{s.max_pallets || "—"} plt</p>
                  <p>Pallets</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{new Date(s.departure_date).toLocaleDateString("en", { month: "short", day: "numeric" })}</p>
                  <p>Departure</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">{s.contact_name || "Transport Co."}</span>
                <Button size="sm" className="gradient-primary text-primary-foreground text-[10px] h-7 px-3" onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSpace(s);
                  setBookingOpen(true);
                }}>
                  Book Now
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Dialog */}
      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Book Space</DialogTitle>
            <DialogDescription>
              {selectedSpace ? `${selectedSpace.origin_city} → ${selectedSpace.destination_city}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium mb-1 block">Cargo Description *</label>
              <Input placeholder="e.g. 4 pallets electronics" value={bookingForm.cargo} onChange={e => setBookingForm(p => ({ ...p, cargo: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium mb-1 block">Weight (kg)</label>
                <Input type="number" placeholder="0" value={bookingForm.weight} onChange={e => setBookingForm(p => ({ ...p, weight: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block">Volume (m³)</label>
                <Input type="number" placeholder="0" value={bookingForm.volume} onChange={e => setBookingForm(p => ({ ...p, volume: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Notes</label>
              <Textarea placeholder="Special requirements..." value={bookingForm.notes} onChange={e => setBookingForm(p => ({ ...p, notes: e.target.value }))} className="bg-secondary/50 border-border/30" />
            </div>
            {selectedSpace && (
              <div className="bg-secondary/30 rounded-xl p-3 text-xs space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">Available</span><span className="font-medium">{selectedSpace.available_capacity_kg || 0} kg / {selectedSpace.available_capacity_cbm || 0} m³</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-bold text-primary">€{selectedSpace.price_flat || "TBD"}</span></div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingOpen(false)}>Cancel</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={handleBook} disabled={!bookingForm.cargo}>
              Send Booking Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default BusinessDashboard;
