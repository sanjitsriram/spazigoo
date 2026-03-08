import { useState, useEffect, useCallback, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Package, Search, Plus, Filter, Loader2, Edit, Trash2,
  MapPin, Calendar, Truck, DollarSign, User, Phone, Mail,
  ArrowRight, CheckCircle2, Clock, AlertTriangle, Weight,
  Layers, FileText, Send, CircleDot, Navigation, Box,
  Thermometer, ShieldAlert, ClipboardList,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";

// Types
interface Load {
  id: string;
  load_number: string;
  status: string;
  customer_name: string | null;
  customer_company: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  reference_number: string | null;
  pickup_city: string;
  pickup_address: string | null;
  pickup_date: string;
  pickup_time_start: string | null;
  pickup_time_end: string | null;
  pickup_contact_name: string | null;
  pickup_contact_phone: string | null;
  pickup_notes: string | null;
  delivery_city: string;
  delivery_address: string | null;
  delivery_date: string | null;
  delivery_time_start: string | null;
  delivery_time_end: string | null;
  delivery_contact_name: string | null;
  delivery_contact_phone: string | null;
  delivery_notes: string | null;
  cargo_description: string;
  commodity_type: string;
  weight_kg: number;
  volume_cbm: number;
  pallet_count: number;
  piece_count: number;
  is_hazmat: boolean;
  hazmat_class: string | null;
  is_fragile: boolean;
  is_stackable: boolean;
  temperature_controlled: boolean;
  temp_min: number | null;
  temp_max: number | null;
  requires_adr: boolean;
  truck_id: string | null;
  driver_id: string | null;
  rate: number | null;
  rate_currency: string;
  payment_terms: string;
  bol_number: string | null;
  driver_instructions: string | null;
  assigned_at: string | null;
  picked_up_at: string | null;
  in_transit_at: string | null;
  delivered_at: string | null;
  invoiced_at: string | null;
  created_at: string;
}

interface TruckOption { id: string; plate_number: string; model: string; capacity_kg: number | null; capacity_cbm: number | null; truck_type: string; assigned_driver_id: string | null; status: string; }
interface DriverOption { id: string; full_name: string; phone: string | null; adr_certified: boolean | null; }

const emptyForm = {
  customer_name: "", customer_company: "", customer_phone: "", customer_email: "", reference_number: "",
  pickup_city: "", pickup_address: "", pickup_date: "", pickup_time_start: "", pickup_time_end: "",
  pickup_contact_name: "", pickup_contact_phone: "", pickup_notes: "",
  delivery_city: "", delivery_address: "", delivery_date: "", delivery_time_start: "", delivery_time_end: "",
  delivery_contact_name: "", delivery_contact_phone: "", delivery_notes: "",
  cargo_description: "", commodity_type: "general", weight_kg: "", volume_cbm: "",
  pallet_count: "", piece_count: "", is_hazmat: false, hazmat_class: "", is_fragile: false,
  is_stackable: false, temperature_controlled: false, temp_min: "", temp_max: "", requires_adr: false,
  truck_id: "", driver_id: "", rate: "", rate_currency: "EUR", payment_terms: "net_30",
  bol_number: "", driver_instructions: "",
};

const commodityTypes = [
  { value: "general", label: "General Cargo" },
  { value: "palletized", label: "Palletized Goods" },
  { value: "bulk", label: "Bulk" },
  { value: "liquid", label: "Liquid" },
  { value: "hazardous", label: "Hazardous (ADR)" },
  { value: "refrigerated", label: "Refrigerated" },
  { value: "fragile", label: "Fragile" },
  { value: "machinery", label: "Machinery / Equipment" },
  { value: "construction", label: "Construction Materials" },
  { value: "automotive", label: "Automotive Parts" },
  { value: "food", label: "Food & Beverage" },
  { value: "pharmaceutical", label: "Pharmaceutical" },
];

const paymentTerms = [
  { value: "prepaid", label: "Prepaid" },
  { value: "cod", label: "Cash on Delivery" },
  { value: "net_15", label: "Net 15" },
  { value: "net_30", label: "Net 30" },
  { value: "net_60", label: "Net 60" },
];

const statusFlow = ["draft", "assigned", "picked_up", "in_transit", "delivered", "invoiced"];
const statusLabels: Record<string, string> = {
  draft: "Draft", assigned: "Assigned", picked_up: "Picked Up",
  in_transit: "In Transit", delivered: "Delivered", invoiced: "Invoiced",
};

export default function LoadsPage() {
  const { user } = useAuth();
  const [loads, setLoads] = useState<Load[]>([]);
  const [trucks, setTrucks] = useState<TruckOption[]>([]);
  const [drivers, setDrivers] = useState<DriverOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [selectedLoad, setSelectedLoad] = useState<Load | null>(null);
  const [formStep, setFormStep] = useState(0);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [loadsRes, trucksRes, driversRes] = await Promise.all([
        supabase.from("loads").select("*").eq("company_id", user.id).order("created_at", { ascending: false }),
        supabase.from("trucks").select("id, plate_number, model, capacity_kg, capacity_cbm, truck_type, assigned_driver_id, status"),
        supabase.from("drivers").select("id, full_name, phone, adr_certified").eq("status", "active"),
      ]);
      if (loadsRes.error) toast.error("Failed to load data");
      if (loadsRes.data) setLoads(loadsRes.data as unknown as Load[]);
      if (trucksRes.data) setTrucks(trucksRes.data as TruckOption[]);
      if (driversRes.data) setDrivers(driversRes.data as DriverOption[]);
    } catch (err) {
      console.error("Loads fetch error:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = useMemo(() => loads.filter(l => {
    const q = search.toLowerCase();
    const matchSearch = !search || l.load_number.toLowerCase().includes(q) || l.pickup_city.toLowerCase().includes(q) || l.delivery_city.toLowerCase().includes(q) || (l.customer_company || "").toLowerCase().includes(q) || l.cargo_description.toLowerCase().includes(q);
    const matchStatus = !statusFilter || l.status === statusFilter;
    return matchSearch && matchStatus;
  }), [loads, search, statusFilter]);

  const stats = useMemo(() => ({
    total: loads.length,
    draft: loads.filter(l => l.status === "draft").length,
    active: loads.filter(l => ["assigned", "picked_up", "in_transit"].includes(l.status)).length,
    delivered: loads.filter(l => l.status === "delivered").length,
    revenue: loads.reduce((sum, l) => sum + (l.rate || 0), 0),
  }), [loads]);

  // Calculate used capacity per truck from active loads (not delivered/invoiced)
  const truckUsage = useMemo(() => {
    const usage: Record<string, { usedKg: number; usedCbm: number; loadCount: number }> = {};
    loads.forEach(l => {
      if (l.truck_id && !["delivered", "invoiced"].includes(l.status)) {
        if (!usage[l.truck_id]) usage[l.truck_id] = { usedKg: 0, usedCbm: 0, loadCount: 0 };
        usage[l.truck_id].usedKg += l.weight_kg || 0;
        usage[l.truck_id].usedCbm += l.volume_cbm || 0;
        usage[l.truck_id].loadCount += 1;
      }
    });
    return usage;
  }, [loads]);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setFormStep(0); setModalOpen(true); };
  const openEdit = (l: Load) => {
    setForm({
      customer_name: l.customer_name || "", customer_company: l.customer_company || "",
      customer_phone: l.customer_phone || "", customer_email: l.customer_email || "",
      reference_number: l.reference_number || "",
      pickup_city: l.pickup_city, pickup_address: l.pickup_address || "",
      pickup_date: l.pickup_date, pickup_time_start: l.pickup_time_start || "",
      pickup_time_end: l.pickup_time_end || "", pickup_contact_name: l.pickup_contact_name || "",
      pickup_contact_phone: l.pickup_contact_phone || "", pickup_notes: l.pickup_notes || "",
      delivery_city: l.delivery_city, delivery_address: l.delivery_address || "",
      delivery_date: l.delivery_date || "", delivery_time_start: l.delivery_time_start || "",
      delivery_time_end: l.delivery_time_end || "", delivery_contact_name: l.delivery_contact_name || "",
      delivery_contact_phone: l.delivery_contact_phone || "", delivery_notes: l.delivery_notes || "",
      cargo_description: l.cargo_description, commodity_type: l.commodity_type,
      weight_kg: l.weight_kg ? String(l.weight_kg) : "", volume_cbm: l.volume_cbm ? String(l.volume_cbm) : "",
      pallet_count: l.pallet_count ? String(l.pallet_count) : "", piece_count: l.piece_count ? String(l.piece_count) : "",
      is_hazmat: l.is_hazmat, hazmat_class: l.hazmat_class || "", is_fragile: l.is_fragile,
      is_stackable: l.is_stackable, temperature_controlled: l.temperature_controlled,
      temp_min: l.temp_min ? String(l.temp_min) : "", temp_max: l.temp_max ? String(l.temp_max) : "",
      requires_adr: l.requires_adr, truck_id: l.truck_id || "", driver_id: l.driver_id || "",
      rate: l.rate ? String(l.rate) : "", rate_currency: l.rate_currency, payment_terms: l.payment_terms,
      bol_number: l.bol_number || "", driver_instructions: l.driver_instructions || "",
    });
    setEditingId(l.id); setFormStep(0); setModalOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    const { validateForm, loadSchema } = await import("@/lib/validations");
    const result = validateForm(loadSchema, form) as { success: boolean; error?: string };
    if (!result.success) { toast.error(result.error || "Validation failed"); return; }
    setSaving(true);
    const payload: Record<string, unknown> = {
      company_id: user.id,
      load_number: "",
      customer_name: form.customer_name || null, customer_company: form.customer_company || null,
      customer_phone: form.customer_phone || null, customer_email: form.customer_email || null,
      reference_number: form.reference_number || null,
      pickup_city: form.pickup_city, pickup_address: form.pickup_address || null,
      pickup_date: form.pickup_date, pickup_time_start: form.pickup_time_start || null,
      pickup_time_end: form.pickup_time_end || null, pickup_contact_name: form.pickup_contact_name || null,
      pickup_contact_phone: form.pickup_contact_phone || null, pickup_notes: form.pickup_notes || null,
      delivery_city: form.delivery_city, delivery_address: form.delivery_address || null,
      delivery_date: form.delivery_date || null, delivery_time_start: form.delivery_time_start || null,
      delivery_time_end: form.delivery_time_end || null, delivery_contact_name: form.delivery_contact_name || null,
      delivery_contact_phone: form.delivery_contact_phone || null, delivery_notes: form.delivery_notes || null,
      cargo_description: form.cargo_description, commodity_type: form.commodity_type,
      weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : 0,
      volume_cbm: form.volume_cbm ? parseFloat(form.volume_cbm) : 0,
      pallet_count: form.pallet_count ? parseInt(form.pallet_count) : 0,
      piece_count: form.piece_count ? parseInt(form.piece_count) : 0,
      is_hazmat: form.is_hazmat, hazmat_class: form.hazmat_class || null,
      is_fragile: form.is_fragile, is_stackable: form.is_stackable,
      temperature_controlled: form.temperature_controlled,
      temp_min: form.temp_min ? parseFloat(form.temp_min) : null,
      temp_max: form.temp_max ? parseFloat(form.temp_max) : null,
      requires_adr: form.requires_adr,
      truck_id: form.truck_id || null, driver_id: form.driver_id || null,
      rate: form.rate ? parseFloat(form.rate) : null, rate_currency: form.rate_currency,
      payment_terms: form.payment_terms, bol_number: form.bol_number || null,
      driver_instructions: form.driver_instructions || null,
    };

    // Set status based on assignment
    if (!editingId) {
      payload.status = form.driver_id ? "assigned" : "draft";
      if (form.driver_id) payload.assigned_at = new Date().toISOString();
    }

    if (editingId) {
      delete payload.load_number;
      const { error } = await supabase.from("loads").update(payload).eq("id", editingId);
      if (error) toast.error(error.message); else toast.success("Load updated");
    } else {
      const { error } = await supabase.from("loads").insert(payload as any);
      if (error) toast.error(error.message); else toast.success(form.driver_id ? "Load assigned to driver!" : "Load created as draft");
    }
    setSaving(false); setModalOpen(false); fetchData();
  };

  const handleStatusChange = async (loadId: string, newStatus: string) => {
    const timestampField = {
      assigned: "assigned_at", picked_up: "picked_up_at",
      in_transit: "in_transit_at", delivered: "delivered_at", invoiced: "invoiced_at",
    }[newStatus];
    const update: Record<string, unknown> = { status: newStatus };
    if (timestampField) update[timestampField] = new Date().toISOString();

    const { error } = await supabase.from("loads").update(update).eq("id", loadId);
    if (error) toast.error(error.message);
    else { toast.success(`Status → ${statusLabels[newStatus]}`); setSelectedLoad(null); fetchData(); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this load?")) return;
    const { error } = await supabase.from("loads").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Load deleted"); fetchData(); }
  };

  const getTruckPlate = (id: string | null) => id ? trucks.find(t => t.id === id)?.plate_number : null;
  const getDriverName = (id: string | null) => id ? drivers.find(d => d.id === id)?.full_name : null;

  const getNextStatus = (current: string) => {
    const idx = statusFlow.indexOf(current);
    return idx >= 0 && idx < statusFlow.length - 1 ? statusFlow[idx + 1] : null;
  };

  const formSteps = [
    { label: "Customer", icon: User },
    { label: "Pickup", icon: MapPin },
    { label: "Delivery", icon: Navigation },
    { label: "Cargo", icon: Package },
    { label: "Assign", icon: Truck },
  ];

  return (
    <AppLayout title="Load Assignment" subtitle="Create loads & assign to drivers">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 mb-5">
        {[
          { icon: ClipboardList, label: "Total Loads", value: stats.total, color: "text-primary", bg: "bg-primary/10" },
          { icon: FileText, label: "Drafts", value: stats.draft, color: "text-muted-foreground", bg: "bg-secondary/50" },
          { icon: Send, label: "Active", value: stats.active, color: "text-accent", bg: "bg-accent/10" },
          { icon: CheckCircle2, label: "Delivered", value: stats.delivered, color: "text-warning", bg: "bg-warning/10" },
          { icon: DollarSign, label: "Revenue", value: `€${stats.revenue.toLocaleString()}`, color: "text-primary", bg: "bg-primary/10" },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="glass rounded-xl p-3 flex flex-col items-center text-center animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`p-2 rounded-lg ${bg} mb-1.5`}><Icon className={`h-4 w-4 ${color}`} /></div>
            <p className="text-lg font-bold font-display">{typeof value === 'number' ? value : value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Search + Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search loads, cities, customers..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border/30 text-xs flex-1 sm:flex-initial">
                <Filter className="h-3.5 w-3.5 mr-1" /> {statusFilter ? statusLabels[statusFilter] : "Status"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All</DropdownMenuItem>
              {statusFlow.map(s => <DropdownMenuItem key={s} onClick={() => setStatusFilter(s)}>{statusLabels[s]}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="text-xs flex-1 sm:flex-initial" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Create Load
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <ClipboardList className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">{loads.length === 0 ? "No loads yet. Create your first load order!" : "No loads match your search."}</p>
          {loads.length === 0 && <Button size="sm" className="mt-3 text-xs" onClick={openAdd}><Plus className="h-3.5 w-3.5 mr-1" /> Create First Load</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((load, i) => (
            <div key={load.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in cursor-pointer" style={{ animationDelay: `${i * 40}ms` }} onClick={() => setSelectedLoad(load)}>
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-primary font-bold">{load.load_number}</span>
                <StatusBadge status={load.status} />
              </div>

              {/* Customer */}
              {(load.customer_company || load.customer_name) && (
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-2">
                  <User className="h-3 w-3" />
                  <span className="font-medium">{load.customer_company || load.customer_name}</span>
                </div>
              )}

              {/* Route */}
              <div className="flex items-center gap-2 mb-3">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-accent" />
                  <div className="w-px h-4 bg-border/40" />
                  <div className="h-2 w-2 rounded-full bg-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold">{load.pickup_city}</p>
                  <p className="text-xs font-semibold mt-1.5">{load.delivery_city}</p>
                </div>
                {load.rate && (
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary">{load.rate_currency} {load.rate}</p>
                  </div>
                )}
              </div>

              {/* Cargo summary */}
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary/50 text-muted-foreground capitalize">
                  {load.commodity_type.replace("_", " ")}
                </span>
                {load.weight_kg > 0 && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary/50 text-muted-foreground">{load.weight_kg.toLocaleString()} kg</span>
                )}
                {load.pallet_count > 0 && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary/50 text-muted-foreground">{load.pallet_count} pallets</span>
                )}
                {load.is_hazmat && <span className="text-[9px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">⚠ Hazmat</span>}
                {load.temperature_controlled && <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">❄ Temp</span>}
              </div>

              {/* Details row */}
              <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground mb-3">
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{load.pickup_date}</p>
                  <p>Pickup</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{getTruckPlate(load.truck_id) || "—"}</p>
                  <p>Truck</p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-1.5 text-center">
                  <p className="font-medium text-foreground">{getDriverName(load.driver_id) || "—"}</p>
                  <p>Driver</p>
                </div>
              </div>

              {/* Status progress */}
              <div className="flex gap-1 mb-2">
                {statusFlow.map((s, idx) => (
                  <div key={s} className={`h-1 flex-1 rounded-full ${statusFlow.indexOf(load.status) >= idx ? "bg-primary" : "bg-secondary/50"}`} />
                ))}
              </div>
              <p className="text-[9px] text-muted-foreground text-right">{statusLabels[load.status]}</p>
            </div>
          ))}
        </div>
      )}

      {/* Detail Sheet */}
      <Sheet open={!!selectedLoad} onOpenChange={() => setSelectedLoad(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-background border-border/30">
          {selectedLoad && (
            <>
              <SheetHeader className="pb-4 border-b border-border/20">
                <SheetTitle className="text-base font-display flex items-center gap-2">
                  {selectedLoad.load_number}
                  <StatusBadge status={selectedLoad.status} />
                </SheetTitle>
                <SheetDescription>
                  {selectedLoad.customer_company || selectedLoad.customer_name || "No customer specified"}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4 pb-4">
                {/* Status Progress */}
                <div className="flex gap-1.5 items-center">
                  {statusFlow.map((s, idx) => (
                    <div key={s} className="flex items-center flex-1">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[8px] font-bold ${statusFlow.indexOf(selectedLoad.status) >= idx ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground"}`}>
                        {idx + 1}
                      </div>
                      {idx < statusFlow.length - 1 && <div className={`h-0.5 flex-1 ${statusFlow.indexOf(selectedLoad.status) > idx ? "bg-primary" : "bg-secondary/50"}`} />}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[8px] text-muted-foreground px-1">
                  {statusFlow.map(s => <span key={s} className="text-center">{statusLabels[s]}</span>)}
                </div>

                {/* Route */}
                <div className="glass rounded-lg p-3">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Route</p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <CircleDot className="h-3.5 w-3.5 text-accent mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-bold">{selectedLoad.pickup_city}</p>
                        {selectedLoad.pickup_address && <p className="text-[10px] text-muted-foreground">{selectedLoad.pickup_address}</p>}
                        <p className="text-[10px] text-muted-foreground">{selectedLoad.pickup_date}{selectedLoad.pickup_time_start ? ` · ${selectedLoad.pickup_time_start}` : ""}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-bold">{selectedLoad.delivery_city}</p>
                        {selectedLoad.delivery_address && <p className="text-[10px] text-muted-foreground">{selectedLoad.delivery_address}</p>}
                        {selectedLoad.delivery_date && <p className="text-[10px] text-muted-foreground">{selectedLoad.delivery_date}{selectedLoad.delivery_time_start ? ` · ${selectedLoad.delivery_time_start}` : ""}</p>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cargo */}
                <div className="glass rounded-lg p-3">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Cargo</p>
                  <p className="text-xs font-medium mb-2">{selectedLoad.cargo_description}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {selectedLoad.weight_kg > 0 && <div><span className="text-muted-foreground">Weight:</span> <span className="font-medium">{selectedLoad.weight_kg.toLocaleString()} kg</span></div>}
                    {selectedLoad.volume_cbm > 0 && <div><span className="text-muted-foreground">Volume:</span> <span className="font-medium">{selectedLoad.volume_cbm} m³</span></div>}
                    {selectedLoad.pallet_count > 0 && <div><span className="text-muted-foreground">Pallets:</span> <span className="font-medium">{selectedLoad.pallet_count}</span></div>}
                    {selectedLoad.piece_count > 0 && <div><span className="text-muted-foreground">Pieces:</span> <span className="font-medium">{selectedLoad.piece_count}</span></div>}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedLoad.is_hazmat && <span className="text-[9px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">⚠ Hazmat {selectedLoad.hazmat_class && `· Class ${selectedLoad.hazmat_class}`}</span>}
                    {selectedLoad.is_fragile && <span className="text-[9px] px-2 py-0.5 rounded-full bg-warning/10 text-warning font-medium">Fragile</span>}
                    {selectedLoad.temperature_controlled && <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">❄ {selectedLoad.temp_min}°C — {selectedLoad.temp_max}°C</span>}
                    {selectedLoad.requires_adr && <span className="text-[9px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">ADR Required</span>}
                  </div>
                </div>

                {/* Assignment */}
                <div className="glass rounded-lg p-3">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Assignment</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Truck:</span> <span className="font-medium">{getTruckPlate(selectedLoad.truck_id) || "—"}</span></div>
                    <div><span className="text-muted-foreground">Driver:</span> <span className="font-medium">{getDriverName(selectedLoad.driver_id) || "—"}</span></div>
                    {selectedLoad.rate && <div><span className="text-muted-foreground">Rate:</span> <span className="font-bold text-accent">{selectedLoad.rate_currency} {selectedLoad.rate}</span></div>}
                    <div><span className="text-muted-foreground">Payment:</span> <span className="font-medium capitalize">{selectedLoad.payment_terms.replace("_", " ")}</span></div>
                  </div>
                </div>

                {selectedLoad.driver_instructions && (
                  <div className="glass rounded-lg p-3">
                    <p className="text-[10px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Driver Instructions</p>
                    <p className="text-xs">{selectedLoad.driver_instructions}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2.5">
                  {getNextStatus(selectedLoad.status) && (
                    <Button size="sm" className="text-xs" onClick={() => handleStatusChange(selectedLoad.id, getNextStatus(selectedLoad.status)!)}>
                      <ArrowRight className="h-3.5 w-3.5 mr-1" /> {statusLabels[getNextStatus(selectedLoad.status)!]}
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="text-xs border-border/30" onClick={() => { setSelectedLoad(null); openEdit(selectedLoad); }}>
                    <Edit className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  {selectedLoad.status === "draft" && (
                    <Button variant="outline" size="sm" className="text-xs border-destructive/30 text-destructive" onClick={() => { setSelectedLoad(null); handleDelete(selectedLoad.id); }}>
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Create/Edit Modal — Multi-step */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[95vw] max-w-lg bg-background border-border/30 max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base">{editingId ? "Edit Load" : "Create Load Order"}</DialogTitle>
            <DialogDescription className="text-xs">Assign cargo to a driver with full pickup & delivery details.</DialogDescription>
          </DialogHeader>

          {/* Step indicators */}
          <div className="flex items-center gap-1 mb-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
            {formSteps.map((step, idx) => (
              <button key={step.label} onClick={() => setFormStep(idx)} className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-all whitespace-nowrap shrink-0 ${formStep === idx ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:bg-secondary"}`}>
                <step.icon className="h-3 w-3" /> <span className="hidden sm:inline">{step.label}</span><span className="sm:hidden">{step.label.slice(0, 3)}</span>
              </button>
            ))}
          </div>

          <div className="space-y-3 mt-1">
            {/* Step 0: Customer */}
            {formStep === 0 && (
              <div className="space-y-3 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Customer Name</Label>
                    <Input placeholder="John Smith" value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Company</Label>
                    <Input placeholder="ACME Corp" value={form.customer_company} onChange={e => setForm({ ...form, customer_company: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Phone</Label>
                    <Input placeholder="+49 123 456" value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Email</Label>
                    <Input type="email" placeholder="john@acme.com" value={form.customer_email} onChange={e => setForm({ ...form, customer_email: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Reference / PO Number</Label>
                  <Input placeholder="PO-2024-001" value={form.reference_number} onChange={e => setForm({ ...form, reference_number: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                </div>
              </div>
            )}

            {/* Step 1: Pickup */}
            {formStep === 1 && (
              <div className="space-y-3 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Pickup City *</Label>
                    <Input placeholder="Berlin" value={form.pickup_city} onChange={e => setForm({ ...form, pickup_city: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Address</Label>
                    <Input placeholder="Warehouse 5, Industrial Zone" value={form.pickup_address} onChange={e => setForm({ ...form, pickup_address: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Pickup Date *</Label>
                    <Input type="date" value={form.pickup_date} onChange={e => setForm({ ...form, pickup_date: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Time From</Label>
                    <Input type="time" value={form.pickup_time_start} onChange={e => setForm({ ...form, pickup_time_start: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Time To</Label>
                    <Input type="time" value={form.pickup_time_end} onChange={e => setForm({ ...form, pickup_time_end: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Contact Name</Label>
                    <Input placeholder="Site manager" value={form.pickup_contact_name} onChange={e => setForm({ ...form, pickup_contact_name: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Contact Phone</Label>
                    <Input placeholder="+49 ..." value={form.pickup_contact_phone} onChange={e => setForm({ ...form, pickup_contact_phone: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Pickup Notes</Label>
                  <Textarea placeholder="e.g. Gate B, ring bell, forklift needed..." value={form.pickup_notes} onChange={e => setForm({ ...form, pickup_notes: e.target.value })} className="bg-secondary/30 border-border/30 mt-1 text-xs min-h-[50px]" />
                </div>
              </div>
            )}

            {/* Step 2: Delivery */}
            {formStep === 2 && (
              <div className="space-y-3 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Delivery City *</Label>
                    <Input placeholder="Munich" value={form.delivery_city} onChange={e => setForm({ ...form, delivery_city: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Address</Label>
                    <Input placeholder="Distribution Center 3" value={form.delivery_address} onChange={e => setForm({ ...form, delivery_address: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Delivery Date</Label>
                    <Input type="date" value={form.delivery_date} onChange={e => setForm({ ...form, delivery_date: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Time From</Label>
                    <Input type="time" value={form.delivery_time_start} onChange={e => setForm({ ...form, delivery_time_start: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Time To</Label>
                    <Input type="time" value={form.delivery_time_end} onChange={e => setForm({ ...form, delivery_time_end: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Contact Name</Label>
                    <Input placeholder="Receiver name" value={form.delivery_contact_name} onChange={e => setForm({ ...form, delivery_contact_name: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Contact Phone</Label>
                    <Input placeholder="+49 ..." value={form.delivery_contact_phone} onChange={e => setForm({ ...form, delivery_contact_phone: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Delivery Notes</Label>
                  <Textarea placeholder="e.g. Dock 4, call 30 min before..." value={form.delivery_notes} onChange={e => setForm({ ...form, delivery_notes: e.target.value })} className="bg-secondary/30 border-border/30 mt-1 text-xs min-h-[50px]" />
                </div>
              </div>
            )}

            {/* Step 3: Cargo */}
            {formStep === 3 && (
              <div className="space-y-3 animate-fade-in">
                <div>
                  <Label className="text-xs">Cargo Description *</Label>
                  <Textarea placeholder="e.g. 8 pallets of packaged electronics, shrink-wrapped" value={form.cargo_description} onChange={e => setForm({ ...form, cargo_description: e.target.value })} className="bg-secondary/30 border-border/30 mt-1 text-xs min-h-[60px]" />
                </div>
                <div>
                  <Label className="text-xs">Commodity Type</Label>
                  <Select value={form.commodity_type} onValueChange={v => setForm({ ...form, commodity_type: v })}>
                    <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>{commodityTypes.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Weight (kg)</Label>
                    <Input type="number" placeholder="5000" value={form.weight_kg} onChange={e => setForm({ ...form, weight_kg: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Volume (m³)</Label>
                    <Input type="number" placeholder="20" value={form.volume_cbm} onChange={e => setForm({ ...form, volume_cbm: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Pallets</Label>
                    <Input type="number" placeholder="8" value={form.pallet_count} onChange={e => setForm({ ...form, pallet_count: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Pieces</Label>
                    <Input type="number" placeholder="120" value={form.piece_count} onChange={e => setForm({ ...form, piece_count: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div className="glass rounded-lg p-3 space-y-2">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Special Requirements</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2">
                      <Switch checked={form.is_hazmat} onCheckedChange={v => setForm({ ...form, is_hazmat: v, requires_adr: v ? true : form.requires_adr })} />
                      <Label className="text-xs">Hazmat (ADR)</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={form.is_fragile} onCheckedChange={v => setForm({ ...form, is_fragile: v })} />
                      <Label className="text-xs">Fragile</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={form.is_stackable} onCheckedChange={v => setForm({ ...form, is_stackable: v })} />
                      <Label className="text-xs">Stackable</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={form.temperature_controlled} onCheckedChange={v => setForm({ ...form, temperature_controlled: v })} />
                      <Label className="text-xs">Temp Controlled</Label>
                    </div>
                  </div>
                  {form.is_hazmat && (
                    <div>
                      <Label className="text-xs">Hazmat Class</Label>
                      <Input placeholder="e.g. 3 (Flammable)" value={form.hazmat_class} onChange={e => setForm({ ...form, hazmat_class: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                    </div>
                  )}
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
                </div>
              </div>
            )}

            {/* Step 4: Assignment */}
            {formStep === 4 && (
              <div className="space-y-3 animate-fade-in">
                {/* Truck Selection — Visual Cards */}
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Select Truck from Fleet</Label>
                  {trucks.length === 0 ? (
                    <div className="glass rounded-xl p-4 text-center">
                      <Truck className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">No trucks in your fleet yet.</p>
                      <p className="text-[10px] text-muted-foreground mt-1">Add trucks in the My Fleet page first.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-1">
                      {trucks.map(t => {
                        const isSelected = form.truck_id === t.id;
                        const assignedDriver = t.assigned_driver_id ? drivers.find(d => d.id === t.assigned_driver_id) : null;
                        const usage = truckUsage[t.id] || { usedKg: 0, usedCbm: 0, loadCount: 0 };
                        const totalKg = t.capacity_kg || 0;
                        const totalCbm = t.capacity_cbm || 0;
                        const freeKg = Math.max(0, totalKg - usage.usedKg);
                        const freeCbm = Math.max(0, totalCbm - usage.usedCbm);
                        const usedPct = totalKg > 0 ? Math.min(100, (usage.usedKg / totalKg) * 100) : 0;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setForm(prev => ({ ...prev, truck_id: "" }));
                              } else {
                                const updates: Partial<typeof form> = { truck_id: t.id };
                                if (assignedDriver) {
                                  updates.driver_id = assignedDriver.id;
                                }
                                setForm(prev => ({ ...prev, ...updates }));
                              }
                            }}
                            className={`flex flex-col gap-2 p-3 rounded-xl border text-left transition-all ${
                              isSelected
                                ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                                : "border-border/30 bg-secondary/20 hover:border-primary/30 hover:bg-secondary/40"
                            }`}
                          >
                            <div className="flex items-start gap-2.5 w-full">
                              <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground"}`}>
                                <Truck className="h-4 w-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold font-mono truncate">{t.plate_number}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{t.model} · <span className="capitalize">{t.truck_type.replace("_", " ")}</span></p>
                                {assignedDriver && (
                                  <p className="text-[9px] text-primary mt-0.5 flex items-center gap-1">
                                    <User className="h-2.5 w-2.5" /> {assignedDriver.full_name}
                                    {assignedDriver.adr_certified && <span className="text-accent">✓ ADR</span>}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-col items-end gap-1 shrink-0">
                                {isSelected && <CheckCircle2 className="h-4 w-4 text-primary" />}
                                <span className={`text-[9px] px-1.5 py-0.5 rounded capitalize ${t.status === "available" ? "bg-accent/10 text-accent" : "bg-warning/10 text-warning"}`}>{t.status}</span>
                              </div>
                            </div>

                            {/* Capacity Bar */}
                            {totalKg > 0 && (
                              <div className="w-full">
                                <div className="flex justify-between text-[9px] mb-0.5">
                                  <span className="text-muted-foreground">{usage.loadCount} load{usage.loadCount !== 1 ? "s" : ""} · {usage.usedKg.toLocaleString()} kg used</span>
                                  <span className={`font-bold ${freeKg > 0 ? "text-accent" : "text-destructive"}`}>{freeKg.toLocaleString()} kg free</span>
                                </div>
                                <div className="w-full bg-secondary/50 rounded-full h-1.5 overflow-hidden">
                                  <div className={`h-full rounded-full transition-all ${usedPct > 90 ? "bg-destructive" : usedPct > 60 ? "bg-warning" : "bg-accent"}`} style={{ width: `${usedPct}%` }} />
                                </div>
                                {totalCbm > 0 && (
                                  <p className="text-[8px] text-muted-foreground mt-0.5">{freeCbm} m³ free of {totalCbm} m³</p>
                                )}
                              </div>
                            )}
                            {!totalKg && (
                              <p className="text-[9px] text-muted-foreground italic">No capacity set</p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Driver Selection — Visual Cards */}
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                    Assign Driver {form.truck_id && trucks.find(t => t.id === form.truck_id)?.assigned_driver_id ? "(auto-selected from truck)" : ""}
                  </Label>
                  {drivers.length === 0 ? (
                    <div className="glass rounded-xl p-4 text-center">
                      <User className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">No active drivers found.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                      {drivers.map(d => {
                        const isSelected = form.driver_id === d.id;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, driver_id: isSelected ? "" : d.id }))}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                              isSelected
                                ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                                : "border-border/30 bg-secondary/20 hover:border-primary/30"
                            }`}
                          >
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${isSelected ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground"}`}>
                              {d.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold truncate">{d.full_name}</p>
                              <div className="flex gap-1.5 mt-0.5">
                                {d.adr_certified && <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-accent/10 text-accent font-medium">ADR ✓</span>}
                                {d.phone && <span className="text-[8px] text-muted-foreground">{d.phone}</span>}
                              </div>
                            </div>
                            {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {form.requires_adr && form.driver_id && (() => {
                  const driver = drivers.find(d => d.id === form.driver_id);
                  if (driver && !driver.adr_certified) {
                    return (
                      <div className="rounded-xl bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2 animate-fade-in">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        <span><strong>Warning:</strong> This load requires ADR certification but {driver.full_name} is not ADR certified.</span>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Pricing */}
                <div className="glass rounded-xl p-3">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="h-3 w-3" /> Pricing & Payment
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs">Rate</Label>
                      <Input type="number" placeholder="1500" value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Currency</Label>
                      <Select value={form.rate_currency} onValueChange={v => setForm({ ...form, rate_currency: v })}>
                        <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                          <SelectItem value="INR">INR</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Payment Terms</Label>
                      <Select value={form.payment_terms} onValueChange={v => setForm({ ...form, payment_terms: v })}>
                        <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>{paymentTerms.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">BOL Number</Label>
                    <Input placeholder="BOL-2024-0001" value={form.bol_number} onChange={e => setForm({ ...form, bol_number: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Driver Instructions</Label>
                  <Textarea placeholder="e.g. Use loading dock B, call customer 1hr before arrival..." value={form.driver_instructions} onChange={e => setForm({ ...form, driver_instructions: e.target.value })} className="bg-secondary/30 border-border/30 mt-1 text-xs min-h-[60px]" />
                </div>
              </div>
            )}

            {/* Navigation + Save */}
            <div className="flex gap-2 pt-2">
              {formStep > 0 && (
                <Button variant="outline" size="sm" className="text-xs" onClick={() => setFormStep(formStep - 1)}>← Back</Button>
              )}
              <div className="flex-1" />
              {formStep < formSteps.length - 1 ? (
                <Button size="sm" className="text-xs" onClick={() => setFormStep(formStep + 1)}>Next →</Button>
              ) : (
                <Button className="text-xs" disabled={saving || !form.pickup_city.trim() || !form.delivery_city.trim() || !form.pickup_date || !form.cargo_description.trim()} onClick={handleSave}>
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                  {editingId ? "Update Load" : (form.driver_id ? "Assign & Create" : "Save as Draft")}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
