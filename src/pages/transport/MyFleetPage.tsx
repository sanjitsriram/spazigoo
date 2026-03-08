import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Truck, Search, Plus, Filter, Loader2, Edit, Trash2,
  Fuel, Calendar, Shield, AlertTriangle, Gauge, Users,
  Wrench, CheckCircle2, Package,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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

interface TruckRow {
  id: string;
  plate_number: string;
  model: string;
  year: number | null;
  truck_type: string;
  capacity_kg: number;
  capacity_cbm: number;
  fuel_type: string;
  status: string;
  mileage: number;
  insurance_expiry: string | null;
  next_service_date: string | null;
  assigned_driver_id: string | null;
  notes: string | null;
  created_at: string;
}

interface DriverOption {
  id: string;
  full_name: string;
}

const emptyForm = {
  plate_number: "",
  model: "",
  year: "",
  truck_type: "standard",
  capacity_kg: "",
  capacity_cbm: "",
  fuel_type: "diesel",
  mileage: "",
  insurance_expiry: "",
  next_service_date: "",
  assigned_driver_id: "",
  notes: "",
};

const truckTypes = [
  { value: "standard", label: "Standard" },
  { value: "semi_trailer", label: "Semi-Trailer" },
  { value: "refrigerated", label: "Refrigerated" },
  { value: "flatbed", label: "Flatbed" },
  { value: "box_truck", label: "Box Truck" },
  { value: "curtain_side", label: "Curtain-Side" },
  { value: "tanker", label: "Tanker" },
];

export default function MyFleetPage() {
  const { user } = useAuth();
  const [trucks, setTrucks] = useState<TruckRow[]>([]);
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
      const [trucksRes, driversRes] = await Promise.all([
        supabase.from("trucks").select("*").order("created_at", { ascending: false }),
        supabase.from("drivers").select("id, full_name").eq("status", "active"),
      ]);
      if (trucksRes.error) toast.error("Failed to load fleet");
      if (trucksRes.data) setTrucks(trucksRes.data as TruckRow[]);
      if (driversRes.data) setDrivers(driversRes.data as DriverOption[]);
    } catch (err) {
      console.error("Fleet fetch error:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = trucks.filter(t => {
    const q = search.toLowerCase();
    const matchSearch = !search || t.plate_number.toLowerCase().includes(q) || t.model.toLowerCase().includes(q);
    const matchStatus = !statusFilter || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: trucks.length,
    available: trucks.filter(t => t.status === "available").length,
    inUse: trucks.filter(t => t.status === "in_use").length,
    maintenance: trucks.filter(t => t.status === "maintenance").length,
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true); };
  const openEdit = (t: TruckRow) => {
    setForm({
      plate_number: t.plate_number,
      model: t.model,
      year: t.year ? String(t.year) : "",
      truck_type: t.truck_type,
      capacity_kg: String(t.capacity_kg || ""),
      capacity_cbm: String(t.capacity_cbm || ""),
      fuel_type: t.fuel_type,
      mileage: String(t.mileage || ""),
      insurance_expiry: t.insurance_expiry || "",
      next_service_date: t.next_service_date || "",
      assigned_driver_id: t.assigned_driver_id || "",
      notes: t.notes || "",
    });
    setEditingId(t.id);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    const { validateForm, truckSchema } = await import("@/lib/validations");
    const result = validateForm(truckSchema, form) as { success: boolean; error?: string };
    if (!result.success) { toast.error(result.error || "Validation failed"); return; }
    setSaving(true);
    const payload = {
      company_id: user.id,
      plate_number: form.plate_number,
      model: form.model,
      year: form.year ? parseInt(form.year) : null,
      truck_type: form.truck_type,
      capacity_kg: form.capacity_kg ? parseFloat(form.capacity_kg) : 0,
      capacity_cbm: form.capacity_cbm ? parseFloat(form.capacity_cbm) : 0,
      fuel_type: form.fuel_type,
      mileage: form.mileage ? parseFloat(form.mileage) : 0,
      insurance_expiry: form.insurance_expiry || null,
      next_service_date: form.next_service_date || null,
      assigned_driver_id: form.assigned_driver_id || null,
      notes: form.notes || null,
    };

    if (editingId) {
      const { error } = await supabase.from("trucks").update(payload).eq("id", editingId);
      if (error) toast.error(error.message); else toast.success("Truck updated");
    } else {
      const { error } = await supabase.from("trucks").insert(payload);
      if (error) toast.error(error.message); else toast.success("Truck added");
    }
    setSaving(false);
    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async (id: string, plate: string) => {
    if (!confirm(`Remove truck ${plate}?`)) return;
    const { error } = await supabase.from("trucks").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success(`${plate} removed`); fetchData(); }
  };

  const getDriverName = (driverId: string | null) => {
    if (!driverId) return null;
    return drivers.find(d => d.id === driverId)?.full_name || null;
  };

  const isExpiringSoon = (dateStr: string | null) => {
    if (!dateStr) return false;
    const diff = new Date(dateStr).getTime() - Date.now();
    return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
  };

  return (
    <AppLayout title="My Fleet" subtitle="Manage your trucks and vehicles">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Truck, label: "Total Trucks", value: stats.total, color: "text-primary", bg: "bg-primary/10" },
          { icon: CheckCircle2, label: "Available", value: stats.available, color: "text-accent", bg: "bg-accent/10" },
          { icon: Gauge, label: "In Use", value: stats.inUse, color: "text-warning", bg: "bg-warning/10" },
          { icon: Wrench, label: "Maintenance", value: stats.maintenance, color: "text-destructive", bg: "bg-destructive/10" },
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
          <Input placeholder="Search trucks..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={e => setSearch(e.target.value)} />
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
              <DropdownMenuItem onClick={() => setStatusFilter("in_use")}>In Use</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("maintenance")}>Maintenance</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="text-xs" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Truck
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Truck className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">{trucks.length === 0 ? "No trucks yet. Add your first truck!" : "No trucks match your search."}</p>
          {trucks.length === 0 && <Button size="sm" className="mt-3 text-xs" onClick={openAdd}><Plus className="h-3.5 w-3.5 mr-1" /> Add First Truck</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((truck, i) => {
            const driverName = getDriverName(truck.assigned_driver_id);
            return (
              <div key={truck.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold font-mono">{truck.plate_number}</h3>
                      <p className="text-[10px] text-muted-foreground">{truck.model} {truck.year ? `(${truck.year})` : ""}</p>
                    </div>
                  </div>
                  <StatusBadge status={truck.status} />
                </div>

                <div className="space-y-1.5 text-xs mb-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type</span>
                    <span className="font-medium capitalize">{truck.truck_type.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Package className="h-3 w-3" /> Capacity</span>
                    <span className="font-medium">{truck.capacity_kg ? `${truck.capacity_kg.toLocaleString()} kg` : "—"} {truck.capacity_cbm ? `/ ${truck.capacity_cbm} m³` : ""}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Fuel className="h-3 w-3" /> Fuel</span>
                    <span className="font-medium capitalize">{truck.fuel_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Users className="h-3 w-3" /> Driver</span>
                    <span className={`font-medium ${driverName ? "text-primary" : "text-muted-foreground"}`}>{driverName || "Unassigned"}</span>
                  </div>
                  {truck.insurance_expiry && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground flex items-center gap-1"><Shield className="h-3 w-3" /> Insurance</span>
                      <span className={`font-medium ${isExpiringSoon(truck.insurance_expiry) ? "text-destructive" : ""}`}>
                        {truck.insurance_expiry} {isExpiringSoon(truck.insurance_expiry) && <AlertTriangle className="h-3 w-3 inline ml-1" />}
                      </span>
                    </div>
                  )}
                  {truck.mileage > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground flex items-center gap-1"><Gauge className="h-3 w-3" /> Mileage</span>
                      <span className="font-medium">{truck.mileage.toLocaleString()} km</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-1.5 pt-3 border-t border-border/20">
                  <Button variant="outline" size="sm" className="flex-1 text-[10px] h-7 border-border/30" onClick={() => openEdit(truck)}>
                    <Edit className="h-3 w-3 mr-1" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-[10px] h-7 border-border/30 px-2 text-destructive hover:text-destructive" onClick={() => handleDelete(truck.id, truck.plate_number)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Truck Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[95vw] max-w-md bg-background border-border/30 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{editingId ? "Edit Truck" : "Add New Truck"}</DialogTitle>
            <DialogDescription className="text-xs">Enter vehicle specifications and details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Plate Number *</Label>
                <Input placeholder="e.g. B-TR 1234" value={form.plate_number} onChange={e => setForm({ ...form, plate_number: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Model *</Label>
                <Input placeholder="e.g. MAN TGX 18.510" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Type</Label>
                <Select value={form.truck_type} onValueChange={v => setForm({ ...form, truck_type: v })}>
                  <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {truckTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Year</Label>
                <Input type="number" placeholder="2024" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Capacity (kg)</Label>
                <Input type="number" placeholder="24000" value={form.capacity_kg} onChange={e => setForm({ ...form, capacity_kg: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Capacity (m³)</Label>
                <Input type="number" placeholder="90" value={form.capacity_cbm} onChange={e => setForm({ ...form, capacity_cbm: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Fuel Type</Label>
                <Select value={form.fuel_type} onValueChange={v => setForm({ ...form, fuel_type: v })}>
                  <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="diesel">Diesel</SelectItem>
                    <SelectItem value="electric">Electric</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="lng">LNG</SelectItem>
                    <SelectItem value="cng">CNG</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Mileage (km)</Label>
                <Input type="number" placeholder="50000" value={form.mileage} onChange={e => setForm({ ...form, mileage: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Insurance Expiry</Label>
                <Input type="date" value={form.insurance_expiry} onChange={e => setForm({ ...form, insurance_expiry: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Next Service</Label>
                <Input type="date" value={form.next_service_date} onChange={e => setForm({ ...form, next_service_date: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div>
              <Label className="text-xs">Assign Driver</Label>
              <Select value={form.assigned_driver_id || "none"} onValueChange={v => setForm({ ...form, assigned_driver_id: v === "none" ? "" : v })}>
                <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue placeholder="No driver assigned" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {drivers.map(d => <SelectItem key={d.id} value={d.id}>{d.full_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full text-xs" disabled={saving || !form.plate_number.trim() || !form.model.trim()} onClick={handleSave}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
              {editingId ? "Update Truck" : "Add Truck"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}