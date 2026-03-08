import { useState, useEffect, useCallback, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Package, Search, Plus, Filter, Loader2, Edit, Trash2,
  MapPin, Calendar, Truck, DollarSign, Thermometer,
  Navigation, ArrowRight, CheckCircle2, Clock, Eye,
  BoxSelect, Weight, Layers, Phone, User, AlertTriangle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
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
  equipment_type: string;
  loading_type: string;
  load_type: string;
  stackable: boolean;
  max_pallets: number | null;
  pickup_time_start: string | null;
  pickup_time_end: string | null;
  total_capacity_kg: number;
  total_capacity_cbm: number;
  used_capacity_kg: number;
  used_capacity_cbm: number;
  existing_cargo_description: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  waypoint_cities: string[] | null;
}

interface TruckOption {
  id: string;
  plate_number: string;
  model: string;
  capacity_kg: number | null;
  capacity_cbm: number | null;
  truck_type: string;
  assigned_driver_id: string | null;
}
interface DriverOption { id: string; full_name: string; phone: string | null; }

const emptyForm = {
  origin_city: "",
  origin_address: "",
  destination_city: "",
  destination_address: "",
  departure_date: "",
  arrival_date: "",
  total_capacity_kg: "",
  total_capacity_cbm: "",
  used_capacity_kg: "",
  used_capacity_cbm: "",
  available_capacity_kg: "",
  available_capacity_cbm: "",
  cargo_type: "general",
  existing_cargo_description: "",
  equipment_type: "curtainside",
  loading_type: "rear",
  load_type: "partial",
  stackable: false,
  max_pallets: "",
  temperature_controlled: false,
  temp_min: "",
  temp_max: "",
  pickup_time_start: "",
  pickup_time_end: "",
  price_per_kg: "",
  price_flat: "",
  currency: "EUR",
  truck_id: "",
  driver_id: "",
  contact_name: "",
  contact_phone: "",
  notes: "",
  waypoint_cities: [] as string[],
  newWaypoint: "",
};

const cargoTypes = [
  { value: "general", label: "General Cargo" },
  { value: "palletized", label: "Palletized" },
  { value: "bulk", label: "Bulk" },
  { value: "liquid", label: "Liquid" },
  { value: "hazardous", label: "Hazardous (ADR)" },
  { value: "refrigerated", label: "Refrigerated" },
  { value: "oversized", label: "Oversized" },
  { value: "fragile", label: "Fragile" },
];

const equipmentTypes = [
  { value: "curtainside", label: "Curtainside" },
  { value: "box", label: "Box / Van" },
  { value: "flatbed", label: "Flatbed" },
  { value: "reefer", label: "Reefer (Refrigerated)" },
  { value: "tanker", label: "Tanker" },
  { value: "lowbed", label: "Lowbed" },
  { value: "container", label: "Container Chassis" },
];

const loadingTypes = [
  { value: "rear", label: "Rear Loading" },
  { value: "side", label: "Side Loading" },
  { value: "top", label: "Top Loading" },
  { value: "rear_side", label: "Rear + Side" },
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
    try {
      const [spacesRes, trucksRes, driversRes] = await Promise.all([
        supabase.from("free_spaces").select("*").eq("company_id", user.id).order("created_at", { ascending: false }),
        supabase.from("trucks").select("id, plate_number, model, capacity_kg, capacity_cbm, truck_type, assigned_driver_id"),
        supabase.from("drivers").select("id, full_name, phone").eq("status", "active"),
      ]);
      if (spacesRes.error) toast.error("Failed to load spaces");
      if (spacesRes.data) setSpaces(spacesRes.data as unknown as FreeSpace[]);
      if (trucksRes.data) setTrucks(trucksRes.data as TruckOption[]);
      if (driversRes.data) setDrivers(driversRes.data as DriverOption[]);
    } catch (err) {
      console.error("Free spaces fetch error:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // When truck is selected, auto-fill capacity + driver + equipment type
  const handleTruckSelect = (truckId: string) => {
    if (truckId === "none") {
      setForm(prev => ({ ...prev, truck_id: "", total_capacity_kg: "", total_capacity_cbm: "" }));
      return;
    }
    const truck = trucks.find(t => t.id === truckId);
    if (!truck) return;
    const updates: Partial<typeof form> = {
      truck_id: truckId,
      total_capacity_kg: truck.capacity_kg ? String(truck.capacity_kg) : "",
      total_capacity_cbm: truck.capacity_cbm ? String(truck.capacity_cbm) : "",
    };
    // Auto-assign driver if truck has one
    if (truck.assigned_driver_id) {
      const driver = drivers.find(d => d.id === truck.assigned_driver_id);
      if (driver) {
        updates.driver_id = driver.id;
        updates.contact_name = driver.full_name;
        updates.contact_phone = driver.phone || "";
      }
    }
    // Map truck_type to equipment_type
    const typeMap: Record<string, string> = {
      standard: "curtainside", refrigerated: "reefer", flatbed: "flatbed",
      tanker: "tanker", container: "container", box: "box",
    };
    if (typeMap[truck.truck_type]) updates.equipment_type = typeMap[truck.truck_type];
    setForm(prev => ({ ...prev, ...updates }));
  };

  // Auto-calculate available capacity
  const calcAvailableKg = useMemo(() => {
    const total = parseFloat(form.total_capacity_kg) || 0;
    const used = parseFloat(form.used_capacity_kg) || 0;
    return Math.max(0, total - used);
  }, [form.total_capacity_kg, form.used_capacity_kg]);

  const calcAvailableCbm = useMemo(() => {
    const total = parseFloat(form.total_capacity_cbm) || 0;
    const used = parseFloat(form.used_capacity_cbm) || 0;
    return Math.max(0, total - used);
  }, [form.total_capacity_cbm, form.used_capacity_cbm]);

  const usedPctKg = useMemo(() => {
    const total = parseFloat(form.total_capacity_kg) || 0;
    const used = parseFloat(form.used_capacity_kg) || 0;
    return total > 0 ? Math.min(100, (used / total) * 100) : 0;
  }, [form.total_capacity_kg, form.used_capacity_kg]);

  const usedPctCbm = useMemo(() => {
    const total = parseFloat(form.total_capacity_cbm) || 0;
    const used = parseFloat(form.used_capacity_cbm) || 0;
    return total > 0 ? Math.min(100, (used / total) * 100) : 0;
  }, [form.total_capacity_cbm, form.used_capacity_cbm]);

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
      total_capacity_kg: String(s.total_capacity_kg || ""),
      total_capacity_cbm: String(s.total_capacity_cbm || ""),
      used_capacity_kg: String(s.used_capacity_kg || ""),
      used_capacity_cbm: String(s.used_capacity_cbm || ""),
      available_capacity_kg: String(s.available_capacity_kg || ""),
      available_capacity_cbm: String(s.available_capacity_cbm || ""),
      cargo_type: s.cargo_type,
      existing_cargo_description: s.existing_cargo_description || "",
      equipment_type: s.equipment_type || "curtainside",
      loading_type: s.loading_type || "rear",
      load_type: s.load_type || "partial",
      stackable: s.stackable,
      max_pallets: s.max_pallets ? String(s.max_pallets) : "",
      temperature_controlled: s.temperature_controlled,
      temp_min: s.temp_min ? String(s.temp_min) : "",
      temp_max: s.temp_max ? String(s.temp_max) : "",
      pickup_time_start: s.pickup_time_start || "",
      pickup_time_end: s.pickup_time_end || "",
      price_per_kg: s.price_per_kg ? String(s.price_per_kg) : "",
      price_flat: s.price_flat ? String(s.price_flat) : "",
      currency: s.currency,
      truck_id: s.truck_id || "",
      driver_id: s.driver_id || "",
      contact_name: s.contact_name || "",
      contact_phone: s.contact_phone || "",
      notes: s.notes || "",
      waypoint_cities: s.waypoint_cities || [],
      newWaypoint: "",
    });
    setEditingId(s.id);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    const { validateForm, freeSpaceSchema } = await import("@/lib/validations");
    const result = validateForm(freeSpaceSchema, { origin_city: form.origin_city, destination_city: form.destination_city, departure_date: form.departure_date, total_capacity_kg: form.total_capacity_kg, total_capacity_cbm: form.total_capacity_cbm, used_capacity_kg: form.used_capacity_kg, used_capacity_cbm: form.used_capacity_cbm, price_flat: form.price_flat, price_per_kg: form.price_per_kg }) as { success: boolean; error?: string };
    if (!result.success) { toast.error(result.error || "Validation failed"); return; }
    setSaving(true);
    const payload = {
      company_id: user.id,
      origin_city: form.origin_city,
      origin_address: form.origin_address || null,
      destination_city: form.destination_city,
      destination_address: form.destination_address || null,
      departure_date: form.departure_date,
      arrival_date: form.arrival_date || null,
      total_capacity_kg: form.total_capacity_kg ? parseFloat(form.total_capacity_kg) : 0,
      total_capacity_cbm: form.total_capacity_cbm ? parseFloat(form.total_capacity_cbm) : 0,
      used_capacity_kg: form.used_capacity_kg ? parseFloat(form.used_capacity_kg) : 0,
      used_capacity_cbm: form.used_capacity_cbm ? parseFloat(form.used_capacity_cbm) : 0,
      available_capacity_kg: calcAvailableKg,
      available_capacity_cbm: calcAvailableCbm,
      cargo_type: form.cargo_type,
      existing_cargo_description: form.existing_cargo_description || null,
      equipment_type: form.equipment_type,
      loading_type: form.loading_type,
      load_type: form.load_type,
      stackable: form.stackable,
      max_pallets: form.max_pallets ? parseInt(form.max_pallets) : null,
      temperature_controlled: form.temperature_controlled,
      temp_min: form.temp_min ? parseFloat(form.temp_min) : null,
      temp_max: form.temp_max ? parseFloat(form.temp_max) : null,
      pickup_time_start: form.pickup_time_start || null,
      pickup_time_end: form.pickup_time_end || null,
      price_per_kg: form.price_per_kg ? parseFloat(form.price_per_kg) : null,
      price_flat: form.price_flat ? parseFloat(form.price_flat) : null,
      currency: form.currency,
      truck_id: form.truck_id || null,
      driver_id: form.driver_id || null,
      contact_name: form.contact_name || null,
      contact_phone: form.contact_phone || null,
      notes: form.notes || null,
      waypoint_cities: form.waypoint_cities.length > 0 ? form.waypoint_cities : null,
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

  const getUsedPct = (s: FreeSpace) => {
    const total = s.total_capacity_kg || 0;
    const used = s.used_capacity_kg || 0;
    return total > 0 ? Math.min(100, (used / total) * 100) : 0;
  };

  return (
    <AppLayout title="Free Space" subtitle="Sell remaining truck capacity">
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
            <Plus className="h-3.5 w-3.5 mr-1" /> Sell Space
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Navigation className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">{spaces.length === 0 ? "No listings yet. Sell your first remaining truck space!" : "No listings match your search."}</p>
          {spaces.length === 0 && <Button size="sm" className="mt-3 text-xs" onClick={openAdd}><Plus className="h-3.5 w-3.5 mr-1" /> Sell Space</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((space, i) => {
            const pctUsed = getUsedPct(space);
            const pctFree = 100 - pctUsed;
            return (
              <div key={space.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                {/* Route Header */}
                <div className="flex items-center gap-2 mb-2">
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

                {/* Capacity Visual */}
                {space.total_capacity_kg > 0 && (
                  <div className="mb-3 p-2.5 rounded-lg bg-secondary/30">
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-muted-foreground">Truck Load</span>
                      <span className="font-bold text-accent">{pctFree.toFixed(0)}% free</span>
                    </div>
                    <div className="w-full bg-secondary/50 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-warning to-warning/70 transition-all"
                        style={{ width: `${pctUsed}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] mt-1 text-muted-foreground">
                      <span>Used: {space.used_capacity_kg?.toLocaleString() || 0} kg</span>
                      <span className="font-semibold text-accent">Free: {space.available_capacity_kg?.toLocaleString()} kg</span>
                    </div>
                  </div>
                )}

                {/* Equipment + Loading badges */}
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {space.equipment_type && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium capitalize">
                      {equipmentTypes.find(e => e.value === space.equipment_type)?.label || space.equipment_type}
                    </span>
                  )}
                  {space.loading_type && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary/50 text-muted-foreground font-medium capitalize">
                      {loadingTypes.find(l => l.value === space.loading_type)?.label || space.loading_type}
                    </span>
                  )}
                  {space.stackable && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">Stackable</span>
                  )}
                  {space.load_type === "partial" && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-warning/10 text-warning font-medium">Partial Load</span>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-1.5 text-xs mb-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Departure</span>
                    <span className="font-medium">
                      {space.departure_date}
                      {space.pickup_time_start && ` · ${space.pickup_time_start}${space.pickup_time_end ? `–${space.pickup_time_end}` : ""}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Package className="h-3 w-3" /> Available</span>
                    <span className="font-medium">
                      {space.available_capacity_kg ? `${space.available_capacity_kg.toLocaleString()} kg` : "—"}
                      {space.available_capacity_cbm ? ` / ${space.available_capacity_cbm} m³` : ""}
                    </span>
                  </div>
                  {space.max_pallets && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground flex items-center gap-1"><Layers className="h-3 w-3" /> Pallets</span>
                      <span className="font-medium">{space.max_pallets} spots</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Accepts</span>
                    <span className="font-medium capitalize">{space.cargo_type.replace("_", " ")}</span>
                  </div>
                  {space.existing_cargo_description && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Onboard</span>
                      <span className="font-medium text-warning truncate max-w-[140px]">{space.existing_cargo_description}</span>
                    </div>
                  )}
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
                  {space.contact_phone && (
                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {space.contact_phone}</span>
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
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[95vw] max-w-lg bg-background border-border/30 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{editingId ? "Edit Listing" : "Sell Remaining Space"}</DialogTitle>
            <DialogDescription className="text-xs">Your truck is partially loaded — sell the remaining capacity.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-2">

            {/* Step 1: Select Truck → auto-fills capacity */}
            <div className="glass rounded-lg p-3">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="h-3 w-3" /> Step 1 — Select Your Truck
              </p>
              <Select value={form.truck_id || "none"} onValueChange={handleTruckSelect}>
                <SelectTrigger className="bg-secondary/30 border-border/30"><SelectValue placeholder="Choose a truck from your fleet" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— No truck selected —</SelectItem>
                  {trucks.map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.plate_number} · {t.model} {t.capacity_kg ? `(${t.capacity_kg.toLocaleString()} kg)` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Step 2: Capacity — What's loaded, what's free */}
            <div className="glass rounded-lg p-3">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                <Weight className="h-3 w-3" /> Step 2 — Capacity
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                <div>
                  <Label className="text-xs">Total Capacity (kg)</Label>
                  <Input type="number" placeholder="24000" value={form.total_capacity_kg} onChange={e => setForm({ ...form, total_capacity_kg: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Total Capacity (m³)</Label>
                  <Input type="number" placeholder="80" value={form.total_capacity_cbm} onChange={e => setForm({ ...form, total_capacity_cbm: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-xs">Already Loaded (kg)</Label>
                  <Input type="number" placeholder="16800" value={form.used_capacity_kg} onChange={e => setForm({ ...form, used_capacity_kg: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Already Loaded (m³)</Label>
                  <Input type="number" placeholder="56" value={form.used_capacity_cbm} onChange={e => setForm({ ...form, used_capacity_cbm: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>

              {/* Visual capacity calculator */}
              {(parseFloat(form.total_capacity_kg) || 0) > 0 && (
                <div className="rounded-lg bg-accent/5 border border-accent/20 p-2.5">
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="text-muted-foreground">Truck usage</span>
                    <span className="font-bold text-accent">{(100 - usedPctKg).toFixed(0)}% available to sell</span>
                  </div>
                  <div className="w-full bg-secondary/50 rounded-full h-3 overflow-hidden mb-1.5">
                    <div className="h-full rounded-full bg-gradient-to-r from-warning to-warning/70 transition-all" style={{ width: `${usedPctKg}%` }} />
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-warning font-medium">Loaded: {(parseFloat(form.used_capacity_kg) || 0).toLocaleString()} kg</span>
                    <span className="text-accent font-bold">Selling: {calcAvailableKg.toLocaleString()} kg / {calcAvailableCbm} m³</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                <div>
                  <Label className="text-xs">Pallet Spots Available</Label>
                  <Input type="number" placeholder="8" value={form.max_pallets} onChange={e => setForm({ ...form, max_pallets: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div className="flex items-end gap-2 pb-1">
                  <Switch checked={form.stackable} onCheckedChange={v => setForm({ ...form, stackable: v })} />
                  <Label className="text-xs">Stackable</Label>
                </div>
              </div>
            </div>

            {/* Step 3: What's already onboard */}
            <div className="glass rounded-lg p-3">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="h-3 w-3" /> Step 3 — Existing Cargo (for compatibility)
              </p>
              <Textarea
                placeholder="e.g. 10 pallets of packaged food products — no chemicals or hazmat allowed alongside"
                value={form.existing_cargo_description}
                onChange={e => setForm({ ...form, existing_cargo_description: e.target.value })}
                className="bg-secondary/30 border-border/30 text-xs min-h-[60px]"
              />
              <p className="text-[9px] text-muted-foreground mt-1">Help buyers know what's compatible with your current load.</p>
            </div>

            {/* Step 4: Route */}
            <div className="glass rounded-lg p-3">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="h-3 w-3" /> Step 4 — Route & Intermediate Stops
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Origin City *</Label>
                  <Input placeholder="e.g. Berlin" value={form.origin_city} onChange={e => setForm({ ...form, origin_city: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Destination City *</Label>
                  <Input placeholder="e.g. Munich" value={form.destination_city} onChange={e => setForm({ ...form, destination_city: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>

              {/* Waypoint cities */}
              <div className="mt-3">
                <Label className="text-xs">Intermediate Stops (cities along the route)</Label>
                <p className="text-[9px] text-muted-foreground mb-1.5">Add cities your truck passes through — MSMEs can book partial routes (e.g. B→C on your A→D route)</p>
                <div className="flex gap-2 mt-1">
                  <Input
                    placeholder="e.g. Leipzig, Nuremberg..."
                    value={form.newWaypoint}
                    onChange={e => setForm({ ...form, newWaypoint: e.target.value })}
                    onKeyDown={e => {
                      if (e.key === "Enter" && form.newWaypoint.trim()) {
                        e.preventDefault();
                        setForm(prev => ({
                          ...prev,
                          waypoint_cities: [...prev.waypoint_cities, prev.newWaypoint.trim()],
                          newWaypoint: "",
                        }));
                      }
                    }}
                    className="bg-secondary/30 border-border/30 flex-1"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    disabled={!form.newWaypoint.trim()}
                    onClick={() => {
                      if (form.newWaypoint.trim()) {
                        setForm(prev => ({
                          ...prev,
                          waypoint_cities: [...prev.waypoint_cities, prev.newWaypoint.trim()],
                          newWaypoint: "",
                        }));
                      }
                    }}
                  >
                    + Add
                  </Button>
                </div>
                {form.waypoint_cities.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="text-[10px] px-2 py-1 rounded-full bg-accent/10 text-accent font-medium">{form.origin_city || "Origin"}</span>
                    {form.waypoint_cities.map((city, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-1 rounded-full bg-primary/10 text-primary font-medium flex items-center gap-1">
                        → {city}
                        <button
                          type="button"
                          className="hover:text-destructive ml-0.5"
                          onClick={() => setForm(prev => ({
                            ...prev,
                            waypoint_cities: prev.waypoint_cities.filter((_, i) => i !== idx),
                          }))}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    <span className="text-[10px] px-2 py-1 rounded-full bg-accent/10 text-accent font-medium">→ {form.destination_city || "Destination"}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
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

            {/* Dates + Time Window */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Departure Date *</Label>
                <Input type="date" value={form.departure_date} onChange={e => setForm({ ...form, departure_date: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Arrival Date</Label>
                <Input type="date" value={form.arrival_date} onChange={e => setForm({ ...form, arrival_date: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Pickup Window Start</Label>
                <Input type="time" value={form.pickup_time_start} onChange={e => setForm({ ...form, pickup_time_start: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Pickup Window End</Label>
                <Input type="time" value={form.pickup_time_end} onChange={e => setForm({ ...form, pickup_time_end: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>

            {/* Equipment + Loading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Equipment Type</Label>
                <Select value={form.equipment_type} onValueChange={v => setForm({ ...form, equipment_type: v })}>
                  <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {equipmentTypes.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Loading Access</Label>
                <Select value={form.loading_type} onValueChange={v => setForm({ ...form, loading_type: v })}>
                  <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {loadingTypes.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Cargo Accepted */}
            <div>
              <Label className="text-xs">What cargo can you accept?</Label>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="h-3 w-3" /> Pricing
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs">Flat Price</Label>
                  <Input type="number" placeholder="500" value={form.price_flat} onChange={e => setForm({ ...form, price_flat: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Price/kg</Label>
                  <Input type="number" placeholder="0.15" step="0.01" value={form.price_per_kg} onChange={e => setForm({ ...form, price_per_kg: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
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

            {/* Driver + Contact */}
            <div className="glass rounded-lg p-3">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                <User className="h-3 w-3" /> Driver & Contact
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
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
                <div>
                  <Label className="text-xs">Contact Name</Label>
                  <Input placeholder="Dispatcher name" value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>
              <div>
                <Label className="text-xs">Contact Phone</Label>
                <Input placeholder="+49 123 456 7890" value={form.contact_phone} onChange={e => setForm({ ...form, contact_phone: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>

            {/* Notes */}
            <div>
              <Label className="text-xs">Additional Notes</Label>
              <Textarea placeholder="Any special instructions for the buyer..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="bg-secondary/30 border-border/30 mt-1 text-xs min-h-[50px]" />
            </div>

            <Button className="w-full text-xs" disabled={saving || !form.origin_city.trim() || !form.destination_city.trim() || !form.departure_date} onClick={handleSave}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
              {editingId ? "Update Listing" : "Publish & Sell Space"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
