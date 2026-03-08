import { useState, useEffect, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Package, TrendingUp, Clock, Search, MapPin, ArrowRight,
  DollarSign, CheckCircle2, Truck, Star, Eye, Filter,
  ShoppingCart, BarChart3, FileText, Download, MessageSquare,
  Navigation, ChevronRight, ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  arrival_date: string | null;
  equipment_type: string | null;
  price_flat: number | null;
  price_per_kg: number | null;
  currency: string | null;
  company_id: string;
  status: string;
  cargo_type: string | null;
  temperature_controlled: boolean | null;
  contact_name: string | null;
  loading_type: string | null;
}

interface Booking {
  id: string;
  free_space_id: string;
  status: string;
  cargo_description: string | null;
  pickup_city: string | null;
  delivery_city: string | null;
  weight_kg: number | null;
  volume_cbm: number | null;
  created_at: string;
  offered_price: number | null;
  currency: string | null;
  transport_company_id: string;
  confirmed_at: string | null;
  booked_at: string | null;
  notes: string | null;
  pallet_count: number | null;
}

interface Review {
  id: string;
  booking_id: string;
  reviewer_id: string;
  rating: number;
  comment: string | null;
  transport_company_id: string;
  created_at: string;
}

const BusinessDashboard = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc" | "date" | null>(null);
  const [spaces, setSpaces] = useState<FreeSpaceSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});
  const [companyRatings, setCompanyRatings] = useState<Record<string, { avg: number; count: number }>>({});
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<FreeSpaceSlot | null>(null);
  const [bookingForm, setBookingForm] = useState({ cargo: "", weight: "", volume: "", notes: "", pallets: "" });
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [tab, setTab] = useState("marketplace");

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    const [spacesRes, bookingsRes, reviewsRes, profilesRes] = await Promise.all([
      supabase.from("free_spaces").select("*").eq("status", "available"),
      supabase.from("bookings").select("*").eq("business_id", user.id),
      supabase.from("reviews" as any).select("*"),
      supabase.from("profiles").select("user_id, full_name"),
    ]);
    setSpaces((spacesRes.data || []) as FreeSpaceSlot[]);
    setBookings((bookingsRes.data || []) as Booking[]);
    const allReviews = ((reviewsRes.data || []) as unknown) as Review[];
    setReviews(allReviews);

    // Company name map
    const names: Record<string, string> = {};
    (profilesRes.data || []).forEach((p: any) => { names[p.user_id] = p.full_name || "Transport Co."; });
    setCompanyNames(names);

    // Avg ratings per company
    const rMap: Record<string, { sum: number; count: number }> = {};
    allReviews.forEach(r => {
      if (!rMap[r.transport_company_id]) rMap[r.transport_company_id] = { sum: 0, count: 0 };
      rMap[r.transport_company_id].sum += r.rating;
      rMap[r.transport_company_id].count += 1;
    });
    const avgMap: Record<string, { avg: number; count: number }> = {};
    Object.entries(rMap).forEach(([k, v]) => { avgMap[k] = { avg: v.sum / v.count, count: v.count }; });
    setCompanyRatings(avgMap);

    setLoading(false);
  };

  const filteredSlots = useMemo(() => {
    let result = spaces.filter((s) => {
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
    if (sortBy === "price_asc") result.sort((a, b) => (a.price_flat || 0) - (b.price_flat || 0));
    if (sortBy === "price_desc") result.sort((a, b) => (b.price_flat || 0) - (a.price_flat || 0));
    if (sortBy === "date") result.sort((a, b) => new Date(a.departure_date).getTime() - new Date(b.departure_date).getTime());
    return result;
  }, [search, priceFilter, sortBy, spaces]);

  const handleBook = async () => {
    if (!selectedSpace || !user) return;
    const { error } = await supabase.from("bookings").insert({
      free_space_id: selectedSpace.id,
      business_id: user.id,
      transport_company_id: selectedSpace.company_id,
      cargo_description: bookingForm.cargo,
      weight_kg: parseFloat(bookingForm.weight) || 0,
      volume_cbm: parseFloat(bookingForm.volume) || 0,
      pallet_count: parseInt(bookingForm.pallets) || 0,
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
      toast.success("Booking request sent!", { description: `${selectedSpace.origin_city} → ${selectedSpace.destination_city}` });
      setBookingOpen(false);
      setBookingForm({ cargo: "", weight: "", volume: "", notes: "", pallets: "" });
      fetchData();
    }
  };

  const handleReview = async () => {
    if (!reviewBooking || !user) return;
    const { error } = await (supabase.from("reviews" as any) as any).insert({
      booking_id: reviewBooking.id,
      reviewer_id: user.id,
      transport_company_id: reviewBooking.transport_company_id,
      rating: reviewForm.rating,
      comment: reviewForm.comment || null,
    });
    if (error) {
      if (error.message.includes("duplicate")) toast.error("You already reviewed this booking");
      else toast.error("Review failed: " + error.message);
    } else {
      toast.success("Review submitted!");
      setReviewOpen(false);
      setReviewForm({ rating: 5, comment: "" });
      fetchData();
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const activeBookings = bookings.filter(b => !["cancelled", "rejected"].includes(b.status));
  const confirmedBookings = bookings.filter(b => b.status === "confirmed");
  const deliveredBookings = bookings.filter(b => b.status === "delivered");
  const totalSpent = confirmedBookings.reduce((s, b) => s + (Number(b.offered_price) || 0), 0);
  const reviewedIds = new Set(reviews.filter(r => r.reviewer_id === user?.id).map(r => r.booking_id));
  const compareSpaces = spaces.filter(s => compareIds.includes(s.id));

  const getTimeAgo = (d: string) => {
    const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  const renderStars = (rating: number, interactive = false, onChange?: (r: number) => void) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          className={`h-4 w-4 ${n <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"} ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
          onClick={interactive && onChange ? () => onChange(n) : undefined}
        />
      ))}
    </div>
  );

  return (
    <AppLayout title="MSME Dashboard" subtitle="Find capacity, track shipments & manage bookings">
      {/* Bento Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "My Bookings", value: String(activeBookings.length), sub: `${bookings.filter(b => b.status === "pending").length} pending`, color: "text-primary", bg: "bg-primary/10" },
          { icon: DollarSign, label: "Spent", value: `€${totalSpent > 1000 ? (totalSpent / 1000).toFixed(1) + "K" : totalSpent}`, sub: "confirmed", color: "text-accent", bg: "bg-accent/10" },
          { icon: CheckCircle2, label: "Delivered", value: String(deliveredBookings.length), sub: "completed", color: "text-green-500", bg: "bg-green-500/10" },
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

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="mb-5">
        <TabsList className="w-full grid grid-cols-3 mb-4">
          <TabsTrigger value="marketplace" className="text-xs">🛒 Marketplace</TabsTrigger>
          <TabsTrigger value="tracking" className="text-xs">📦 Tracking</TabsTrigger>
          <TabsTrigger value="history" className="text-xs">📋 History</TabsTrigger>
        </TabsList>

        {/* ===== MARKETPLACE TAB ===== */}
        <TabsContent value="marketplace">
          {/* Search + Filters */}
          <div className="mb-3 flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[150px]">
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border-border/30 text-muted-foreground shrink-0">
                  <ArrowUpDown className="h-4 w-4 mr-1" /> Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setSortBy(null)}>Default</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("price_asc")}>Price: Low → High</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("price_desc")}>Price: High → Low</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("date")}>Earliest Departure</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {compareIds.length >= 2 && (
              <Button size="sm" variant="secondary" onClick={() => setCompareOpen(true)} className="text-xs">
                Compare ({compareIds.length})
              </Button>
            )}
          </div>

          {/* Space Cards */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredSlots.length === 0 ? (
            <div className="glass rounded-xl p-8 text-center">
              <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No available spaces found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredSlots.map((s, i) => {
                const cr = companyRatings[s.company_id];
                return (
                  <div key={s.id} className={`glass rounded-xl p-4 transition-all animate-fade-in ${compareIds.includes(s.id) ? "ring-2 ring-primary" : "hover:border-primary/20"}`} style={{ animationDelay: `${i * 40}ms` }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium capitalize">{s.equipment_type || "Standard"}</span>
                        {s.temperature_controlled && <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">❄️</span>}
                      </div>
                      <button onClick={() => toggleCompare(s.id)} className={`text-[9px] px-2 py-0.5 rounded-full border transition-colors ${compareIds.includes(s.id) ? "border-primary bg-primary/10 text-primary" : "border-border/30 text-muted-foreground hover:border-primary/30"}`}>
                        {compareIds.includes(s.id) ? "✓ Comparing" : "+ Compare"}
                      </button>
                    </div>

                    {/* Route */}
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
                        {s.price_per_kg ? <p className="text-[10px] text-muted-foreground">€{s.price_per_kg}/kg</p> : null}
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
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">{companyNames[s.company_id] || "Transport Co."}</span>
                        {cr && (
                          <span className="flex items-center gap-0.5 text-[10px] text-yellow-500">
                            <Star className="h-3 w-3 fill-yellow-400" /> {cr.avg.toFixed(1)} ({cr.count})
                          </span>
                        )}
                      </div>
                      <Button size="sm" className="gradient-primary text-primary-foreground text-[10px] h-7 px-3" onClick={() => { setSelectedSpace(s); setBookingOpen(true); }}>
                        Book Now
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ===== TRACKING TAB ===== */}
        <TabsContent value="tracking">
          {activeBookings.length === 0 ? (
            <div className="glass rounded-xl p-8 text-center">
              <Navigation className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No active shipments to track</p>
              <p className="text-xs text-muted-foreground mt-1">Book a space from the marketplace to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeBookings.map((b) => {
                const steps = ["pending", "confirmed", "picked_up", "in_transit", "delivered"];
                const currentIdx = steps.indexOf(b.status);
                const progressPct = Math.max(0, ((currentIdx) / (steps.length - 1)) * 100);
                return (
                  <div key={b.id} className="glass rounded-xl p-4 animate-fade-in">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-semibold">{b.pickup_city} → {b.delivery_city}</p>
                        <p className="text-[10px] text-muted-foreground">{b.cargo_description || "Cargo"} · {b.weight_kg || 0} kg</p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                    {/* Progress steps */}
                    <div className="mb-2">
                      <Progress value={progressPct} className="h-1.5 mb-2" />
                      <div className="flex justify-between text-[9px] text-muted-foreground">
                        {steps.map((step, idx) => (
                          <span key={step} className={idx <= currentIdx ? "text-primary font-medium" : ""}>
                            {step === "pending" ? "Booked" :
                             step === "confirmed" ? "Confirmed" :
                             step === "picked_up" ? "Picked Up" :
                             step === "in_transit" ? "In Transit" : "Delivered"}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs mt-2">
                      <span className="text-muted-foreground">{companyNames[b.transport_company_id] || "Transport Co."}</span>
                      <span className="font-bold text-primary">€{b.offered_price || 0}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ===== HISTORY TAB ===== */}
        <TabsContent value="history">
          {bookings.length === 0 ? (
            <div className="glass rounded-xl p-8 text-center">
              <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No booking history yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((b) => (
                <div key={b.id} className="glass rounded-xl p-4 animate-fade-in">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-semibold">{b.pickup_city} → {b.delivery_city}</p>
                      <p className="text-[10px] text-muted-foreground">{b.cargo_description || "Cargo"} · {getTimeAgo(b.created_at)}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px] mb-3">
                    <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                      <p className="font-medium text-foreground">{b.weight_kg || 0} kg</p>
                      <p className="text-muted-foreground">Weight</p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                      <p className="font-medium text-foreground">{b.pallet_count || 0} plt</p>
                      <p className="text-muted-foreground">Pallets</p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                      <p className="font-bold text-primary">€{b.offered_price || 0}</p>
                      <p className="text-muted-foreground">Price</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">{companyNames[b.transport_company_id] || "Transport Co."}</span>
                    <div className="flex items-center gap-2">
                      {b.status === "confirmed" || b.status === "delivered" ? (
                        <Button size="sm" variant="outline" className="text-[10px] h-7" onClick={() => {
                          toast.success("Invoice downloaded!", { description: `${b.pickup_city} → ${b.delivery_city} · €${b.offered_price}` });
                        }}>
                          <Download className="h-3 w-3 mr-1" /> Invoice
                        </Button>
                      ) : null}
                      {(b.status === "confirmed" || b.status === "delivered") && !reviewedIds.has(b.id) ? (
                        <Button size="sm" className="text-[10px] h-7 bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20" variant="outline" onClick={() => {
                          setReviewBooking(b);
                          setReviewForm({ rating: 5, comment: "" });
                          setReviewOpen(true);
                        }}>
                          <Star className="h-3 w-3 mr-1" /> Rate
                        </Button>
                      ) : reviewedIds.has(b.id) ? (
                        <span className="text-[10px] text-yellow-500 flex items-center gap-0.5">
                          <Star className="h-3 w-3 fill-yellow-400" /> Reviewed
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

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
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium mb-1 block">Weight (kg)</label>
                <Input type="number" placeholder="0" value={bookingForm.weight} onChange={e => setBookingForm(p => ({ ...p, weight: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block">Volume (m³)</label>
                <Input type="number" placeholder="0" value={bookingForm.volume} onChange={e => setBookingForm(p => ({ ...p, volume: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block">Pallets</label>
                <Input type="number" placeholder="0" value={bookingForm.pallets} onChange={e => setBookingForm(p => ({ ...p, pallets: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Notes</label>
              <Textarea placeholder="Special requirements..." value={bookingForm.notes} onChange={e => setBookingForm(p => ({ ...p, notes: e.target.value }))} className="bg-secondary/50 border-border/30" />
            </div>
            {selectedSpace && (
              <div className="bg-secondary/30 rounded-xl p-3 text-xs space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">Carrier</span><span className="font-medium">{companyNames[selectedSpace.company_id] || "Transport Co."}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Available</span><span className="font-medium">{selectedSpace.available_capacity_kg || 0} kg / {selectedSpace.available_capacity_cbm || 0} m³</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Equipment</span><span className="font-medium capitalize">{selectedSpace.equipment_type || "Standard"}</span></div>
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

      {/* Review Dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Rate Transport</DialogTitle>
            <DialogDescription>
              {reviewBooking ? `${reviewBooking.pickup_city} → ${reviewBooking.delivery_city}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center py-3">
              {renderStars(reviewForm.rating, true, (r) => setReviewForm(p => ({ ...p, rating: r })))}
              <p className="text-xs text-muted-foreground mt-2">
                {reviewForm.rating === 5 ? "Excellent!" : reviewForm.rating === 4 ? "Great" : reviewForm.rating === 3 ? "Good" : reviewForm.rating === 2 ? "Fair" : "Poor"}
              </p>
            </div>
            <Textarea
              placeholder="Share your experience (optional)..."
              value={reviewForm.comment}
              onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
              className="bg-secondary/50 border-border/30"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOpen(false)}>Cancel</Button>
            <Button className="gradient-primary text-primary-foreground" onClick={handleReview}>
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Compare Dialog */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Compare Quotes</DialogTitle>
            <DialogDescription>Side-by-side comparison of {compareSpaces.length} spaces</DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/20">
                  <th className="text-left p-2 text-muted-foreground">Detail</th>
                  {compareSpaces.map(s => (
                    <th key={s.id} className="text-center p-2 font-medium">{s.origin_city} → {s.destination_city}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {[
                  { label: "Price", fn: (s: FreeSpaceSlot) => `€${s.price_flat || "—"}` },
                  { label: "Per kg", fn: (s: FreeSpaceSlot) => s.price_per_kg ? `€${s.price_per_kg}` : "—" },
                  { label: "Capacity", fn: (s: FreeSpaceSlot) => `${s.available_capacity_kg || 0} kg` },
                  { label: "Pallets", fn: (s: FreeSpaceSlot) => `${s.max_pallets || "—"}` },
                  { label: "Equipment", fn: (s: FreeSpaceSlot) => s.equipment_type || "Standard" },
                  { label: "Departure", fn: (s: FreeSpaceSlot) => new Date(s.departure_date).toLocaleDateString("en", { month: "short", day: "numeric" }) },
                  { label: "Carrier", fn: (s: FreeSpaceSlot) => companyNames[s.company_id] || "Transport Co." },
                  { label: "Rating", fn: (s: FreeSpaceSlot) => companyRatings[s.company_id] ? `⭐ ${companyRatings[s.company_id].avg.toFixed(1)}` : "No reviews" },
                ].map(row => (
                  <tr key={row.label}>
                    <td className="p-2 text-muted-foreground">{row.label}</td>
                    {compareSpaces.map(s => (
                      <td key={s.id} className="p-2 text-center font-medium">{row.fn(s)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setCompareOpen(false); setCompareIds([]); }}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default BusinessDashboard;
