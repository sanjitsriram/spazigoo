import { useState, useEffect, useCallback, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Package, Search, Plus, Filter, Loader2, Edit, Trash2,
  MapPin, Calendar, Truck, DollarSign, Thermometer,
  Navigation, ArrowRight, CheckCircle2, Clock, Eye,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface FreeSpace {
  id: string;
  truck_id: string | null;
  driver_id: string | null;
  origin_city: string;
  origin_address: string | null;
  destination_city: string;
  destination_address: string | null;
  departure_date: string;
  arrival_date: string | null;
  available_capacity_kg: number;
  available_capacity_cbm: number;
  cargo_type: string;
  temperature_controlled: boolean;
  temp_min: number | null;
  temp_max: number | null;
  price_per_kg: number | null;
  price_flat: number | null;
  currency: string;
  status: string;
  notes: string | null;
  created_at: string;
}

interface TruckOption { id: string; plate_number: string; model: string; }
interface DriverOption { id: string; full_name: string; }

const emptyForm = {
  origin_city: "",
  origin_address: "",
  destination_city: "",
  destination_address: "",
  departure_date: "",
  arrival_date: "",
  available_capacity_kg: "",
  available_capacity_cbm: "",
  cargo_type: "general",
  temperature_controlled: false,
  temp_min: "",
  temp_max: "",
  price_per_kg: "",
  price_flat: "",
  currency: "EUR",
  truck_id: "",
  driver_id: "",
  notes: "",
};

const cargoTypes = [
  { value: "general", label: "General Cargo" },
  { value: "palletized", label: "Palletized" },
  { value: "bulk", label: "Bulk" },
  { value: "liquid", label: "Liquid" },
  { value: "hazardous", label: "Hazardous (ADR)" },
  { value: "refrigerated", label: "Refrigerated" },
  { value: "oversized", label: "Oversized" },
];

export default function FreeSpacePage() {
  const { user } = useAuth();
  const [spaces, setSpaces] = useState<FreeSpace[]>([]);
  const [trucks, setTrucks] = useState<TruckOption[]>([]);
  const [drivers, setDrivers] = useState<DriverOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [spacesRes, trucksRes, driversRes] = await Promise.all([
      supabase.from("free_spaces").select("*").eq("company_id", user.id).order("created_at", { ascending: false }),
      supabase.from("trucks").select("id, plate_number, model"),
      supabase.from("drivers").select("id, full_name").eq("status", "active"),
    ]);
    if (spacesRes.data) setSpaces(spacesRes.data as FreeSpace[]);
    if (trucksRes.data) setTrucks(trucksRes.data as TruckOption[]);
    if (driversRes.data) setDrivers(driversRes.data as DriverOption[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = useMemo(() => spaces.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !search || s.origin_city.toLowerCase().includes(q) || s.destination_city.toLowerCase().includes(q);
    const matchStatus = !statusFilter || s.status === statusFilter;
    return matchSearch && matchStatus;
  }), [spaces, search, statusFilter]);

  const stats = {
    total: spaces.length,
    available: spaces.filter(s => s.status === "available").length,
    booked: spaces.filter(s => s.status === "booked").length,
    expired: spaces.filter(s => s.status === "expired").length,
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true); };
  const openEdit = (s: FreeSpace) => {
    setForm({
      origin_city: s.origin_city,
      origin_address: s.origin_address || "",
      destination_city: s.destination_city,
      destination_address: s.destination_address || "",
      departure_date: s.departure_date,
      arrival_date: s.arrival_date || "",
      available_capacity_kg: String(s.available_capacity_kg || ""),
      available_capacity_cbm: String(s.available_capacity_cbm || ""),
      cargo_type: s.cargo_type,
      temperature_controlled: s.temperature_controlled,
      temp_min: s.temp_min ? String(s.temp_min) : "",
      temp_max: s.temp_max ? String(s.temp_max) : "",
      price_per_kg: s.price_per_kg ? String(s.price_per_kg) : "",
      price_flat: s.price_flat ? String(s.price_flat) : "",
      currency: s.currency,
      truck_id: s.truck_id || "",
      driver_id: s.driver_id || "",
      notes: s.notes || "",
    });
    setEditingId(s.id);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!user || !form.origin_city.trim() || !form.destination_city.trim() || !form.departure_date) return;
    setSaving(true);
    const payload = {
      company_id: user.id,
      origin_city: form.origin_city,
      origin_address: form.origin_address || null,
      destination_city: form.destination_city,
      destination_address: form.destination_address || null,
      departure_date: form.departure_date,
      arrival_date: form.arrival_date || null,
      available_capacity_kg: form.available_capacity_kg ? parseFloat(form.available_capacity_kg) : 0,
      available_capacity_cbm: form.available_capacity_cbm ? parseFloat(form.available_capacity_cbm) : 0,
      cargo_type: form.cargo_type,
      temperature_controlled: form.temperature_controlled,
      temp_min: form.temp_min ? parseFloat(form.temp_min) : null,
      temp_max: form.temp_max ? parseFloat(form.temp_max) : null,
      price_per_kg: form.price_per_kg ? parseFloat(form.price_per_kg) : null,
      price_flat: form.price_flat ? parseFloat(form.price_flat) : null,
      currency: form.currency,
      truck_id: form.truck_id || null,
      driver_id: form.driver_id || null,
      notes: form.notes || null,
      status: "available",
    };

    if (editingId) {
      const { error } = await supabase.from("free_spaces").update(payload).eq("id", editingId);
      if (error) toast.error(error.message); else toast.success("Listing updated");
    } else {
      const { error } = await supabase.from("free_spaces").insert(payload);
      if (error) toast.error(error.message); else toast.success("Space published!");
    }
    setSaving(false);
    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this listing?")) return;
    const { error } = await supabase.from("free_spaces").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Listing removed"); fetchData(); }
  };

  const getTruckPlate = (id: string | null) => id ? trucks.find(t => t.id === id)?.plate_number : null;
  const getDriverName = (id: string | null) => id ? drivers.find(d => d.id === id)?.full_name : null;

  return (
    <AppLayout title="Free Space" subtitle="Publish available truck capacity">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Package, label: "Total Listings", value: stats.total, color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Available", value: stats.available, color: "text-accent", bg: "bg-accent/10" },
          { icon: Eye, label: "Booked", value: stats.booked, color: "text-warning", bg: "bg-warning/10" },
          { icon: Clock, label: "Expired", value: stats.expired, color: "text-muted-foreground", bg: "bg-secondary/50" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Search + Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by city..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-xs">
                <Filter className="h-3.5 w-3.5 mr-1" /> {statusFilter || "Status"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("available")}>Available</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("booked")}>Booked</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("expired")}>Expired</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="text-xs" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Publish Space
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Navigation className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">{spaces.length === 0 ? "No listings yet. Publish your first free space!" : "No listings match your search."}</p>
          {spaces.length === 0 && <Button size="sm" className="mt-3 text-xs" onClick={openAdd}><Plus className="h-3.5 w-3.5 mr-1" /> Publish First Space</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((space, i) => (
            <div key={space.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
              {/* Route Header */}
              <div className="flex items-center gap-2 mb-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Navigation className="h-4 w-4 text-primary" />
                </div>
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  <span className="text-sm font-bold truncate">{space.origin_city}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-sm font-bold truncate">{space.destination_city}</span>
                </div>
                <StatusBadge status={space.status} />
              </div>

              <div className="space-y-1.5 text-xs mb-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Departure</span>
                  <span className="font-medium">{space.departure_date}</span>
                </div>
                {space.arrival_date && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Arrival</span>
                    <span className="font-medium">{space.arrival_date}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1"><Package className="h-3 w-3" /> Capacity</span>
                  <span className="font-medium">
                    {space.available_capacity_kg ? `${space.available_capacity_kg.toLocaleString()} kg` : "—"}
                    {space.available_capacity_cbm ? ` / ${space.available_capacity_cbm} m³` : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cargo</span>
                  <span className="font-medium capitalize">{space.cargo_type.replace("_", " ")}</span>
                </div>
                {space.temperature_controlled && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Thermometer className="h-3 w-3" /> Temp</span>
                    <span className="font-medium text-primary">{space.temp_min}°C — {space.temp_max}°C</span>
                  </div>
                )}
                {(space.price_flat || space.price_per_kg) && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><DollarSign className="h-3 w-3" /> Price</span>
                    <span className="font-bold text-accent">
                      {space.price_flat ? `${space.currency} ${space.price_flat}` : `${space.currency} ${space.price_per_kg}/kg`}
                    </span>
                  </div>
                )}
              </div>

              {/* Truck + Driver */}
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-3">
                {getTruckPlate(space.truck_id) && (
                  <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> {getTruckPlate(space.truck_id)}</span>
                )}
                {getDriverName(space.driver_id) && (
                  <span className="flex items-center gap-1">👤 {getDriverName(space.driver_id)}</span>
                )}
              </div>

              <div className="flex gap-1.5 pt-3 border-t border-border/20">
                <Button variant="outline" size="sm" className="flex-1 text-[10px] h-7 border-border/30" onClick={() => openEdit(space)}>
                  <Edit className="h-3 w-3 mr-1" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="text-[10px] h-7 border-border/30 px-2 text-destructive hover:text-destructive" onClick={() => handleDelete(space.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg bg-background border-border/30 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{editingId ? "Edit Listing" : "Publish Free Space"}</DialogTitle>
            <DialogDescription className="text-xs">Set route, capacity, and pricing for your available space.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            {/* Route */}
            <div className="glass rounded-lg p-3">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Route</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Origin City *</Label>
                  <Input placeholder="e.g. Berlin" value={form.origin_city} onChange={e => setForm({ ...form, origin_city: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Destination City *</Label>
                  <Input placeholder="e.g. Munich" value={form.destination_city} onChange={e => setForm({ ...form, destination_city: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div>
                  <Label className="text-xs">Origin Address</Label>
                  <Input placeholder="Street, zip" value={form.origin_address} onChange={e => setForm({ ...form, origin_address: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Destination Address</Label>
                  <Input placeholder="Street, zip" value={form.destination_address} onChange={e => setForm({ ...form, destination_address: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Departure Date *</Label>
                <Input type="date" value={form.departure_date} onChange={e => setForm({ ...form, departure_date: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Est. Arrival Date</Label>
                <Input type="date" value={form.arrival_date} onChange={e => setForm({ ...form, arrival_date: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>

            {/* Capacity */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Capacity (kg)</Label>
                <Input type="number" placeholder="5000" value={form.available_capacity_kg} onChange={e => setForm({ ...form, available_capacity_kg: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Capacity (m³)</Label>
                <Input type="number" placeholder="30" value={form.available_capacity_cbm} onChange={e => setForm({ ...form, available_capacity_cbm: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>

            {/* Cargo type */}
            <div>
              <Label className="text-xs">Cargo Type</Label>
              <Select value={form.cargo_type} onValueChange={v => setForm({ ...form, cargo_type: v })}>
                <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {cargoTypes.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Temperature */}
            <div className="flex items-center gap-2">
              <Switch checked={form.temperature_controlled} onCheckedChange={v => setForm({ ...form, temperature_controlled: v })} />
              <Label className="text-xs">Temperature Controlled</Label>
            </div>
            {form.temperature_controlled && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Min Temp (°C)</Label>
                  <Input type="number" placeholder="2" value={form.temp_min} onChange={e => setForm({ ...form, temp_min: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Max Temp (°C)</Label>
                  <Input type="number" placeholder="8" value={form.temp_max} onChange={e => setForm({ ...form, temp_max: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>
            )}

            {/* Pricing */}
            <div className="glass rounded-lg p-3">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Pricing</p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs">Flat Price</Label>
                  <Input type="number" placeholder="500" value={form.price_flat} onChange={e => setForm({ ...form, price_flat: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Price/kg</Label>
                  <Input type="number" placeholder="0.15" value={form.price_per_kg} onChange={e => setForm({ ...form, price_per_kg: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Currency</Label>
                  <Select value={form.currency} onValueChange={v => setForm({ ...form, currency: v })}>
                    <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="INR">INR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Assignment */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Assign Truck</Label>
                <Select value={form.truck_id || "none"} onValueChange={v => setForm({ ...form, truck_id: v === "none" ? "" : v })}>
                  <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue placeholder="Optional" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {trucks.map(t => <SelectItem key={t.id} value={t.id}>{t.plate_number}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Assign Driver</Label>
                <Select value={form.driver_id || "none"} onValueChange={v => setForm({ ...form, driver_id: v === "none" ? "" : v })}>
                  <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue placeholder="Optional" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {drivers.map(d => <SelectItem key={d.id} value={d.id}>{d.full_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button className="w-full text-xs" disabled={saving || !form.origin_city.trim() || !form.destination_city.trim() || !form.departure_date} onClick={handleSave}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
              {editingId ? "Update Listing" : "Publish Space"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}