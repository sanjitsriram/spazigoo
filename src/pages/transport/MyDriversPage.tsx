import { useState, useEffect, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Users, Search, Plus, Phone, Mail, FileText, Shield,
  AlertTriangle, Calendar, Edit, Trash2, Truck, Star,
  Filter, Loader2, UserCheck, Clock,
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

interface Driver {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  license_type: string;
  license_expiry: string | null;
  adr_certified: boolean;
  cpc_expiry: string | null;
  medical_expiry: string | null;
  status: string;
  notes: string | null;
  created_at: string;
}

interface TruckOption {
  id: string;
  plate_number: string;
  model: string;
  assigned_driver_id: string | null;
}

const emptyForm = {
  full_name: "",
  email: "",
  phone: "",
  license_type: "C",
  license_expiry: "",
  adr_certified: false,
  cpc_expiry: "",
  medical_expiry: "",
  notes: "",
};

export default function MyDriversPage() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trucks, setTrucks] = useState<TruckOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignDriverId, setAssignDriverId] = useState<string | null>(null);
  const [selectedTruckId, setSelectedTruckId] = useState<string>("");

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [driversRes, trucksRes] = await Promise.all([
        supabase.from("drivers").select("*").order("created_at", { ascending: false }),
        supabase.from("trucks").select("id, plate_number, model, assigned_driver_id"),
      ]);
      if (driversRes.error) toast.error("Failed to load drivers");
      if (driversRes.data) setDrivers(driversRes.data as Driver[]);
      if (trucksRes.data) setTrucks(trucksRes.data as TruckOption[]);
    } catch (err) {
      console.error("Drivers fetch error:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = drivers.filter(d => {
    const q = search.toLowerCase();
    const matchSearch = !search || d.full_name.toLowerCase().includes(q) || (d.email?.toLowerCase().includes(q));
    const matchStatus = !statusFilter || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: drivers.length,
    active: drivers.filter(d => d.status === "active").length,
    inactive: drivers.filter(d => d.status === "inactive").length,
    expiring: drivers.filter(d => {
      if (!d.license_expiry) return false;
      const diff = new Date(d.license_expiry).getTime() - Date.now();
      return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
    }).length,
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setModalOpen(true); };
  const openEdit = (d: Driver) => {
    setForm({
      full_name: d.full_name,
      email: d.email || "",
      phone: d.phone || "",
      license_type: d.license_type,
      license_expiry: d.license_expiry || "",
      adr_certified: d.adr_certified,
      cpc_expiry: d.cpc_expiry || "",
      medical_expiry: d.medical_expiry || "",
      notes: d.notes || "",
    });
    setEditingId(d.id);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    const { validateForm, driverSchema } = await import("@/lib/validations");
    const result = validateForm(driverSchema, form) as { success: boolean; error?: string };
    if (!result.success) { toast.error(result.error || "Validation failed"); return; }
    setSaving(true);
    const payload = {
      company_id: user.id,
      full_name: form.full_name,
      email: form.email || null,
      phone: form.phone || null,
      license_type: form.license_type,
      license_expiry: form.license_expiry || null,
      adr_certified: form.adr_certified,
      cpc_expiry: form.cpc_expiry || null,
      medical_expiry: form.medical_expiry || null,
      notes: form.notes || null,
    };

    if (editingId) {
      const { error } = await supabase.from("drivers").update(payload).eq("id", editingId);
      if (error) { toast.error(error.message); } else { toast.success("Driver updated"); }
    } else {
      const { error } = await supabase.from("drivers").insert(payload);
      if (error) { toast.error(error.message); } else { toast.success("Driver added"); }
    }
    setSaving(false);
    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remove ${name}?`)) return;
    const { error } = await supabase.from("drivers").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success(`${name} removed`); fetchData(); }
  };

  const handleAssign = async () => {
    if (!assignDriverId || !selectedTruckId) return;
    // Unassign from current truck if any
    await supabase.from("trucks").update({ assigned_driver_id: null }).eq("assigned_driver_id", assignDriverId);
    // Assign to new truck
    const { error } = await supabase.from("trucks").update({ assigned_driver_id: assignDriverId }).eq("id", selectedTruckId);
    if (error) toast.error(error.message);
    else { toast.success("Truck assigned"); fetchData(); }
    setAssignModalOpen(false);
  };

  const getAssignedTruck = (driverId: string) => trucks.find(t => t.assigned_driver_id === driverId);

  const isExpiringSoon = (dateStr: string | null) => {
    if (!dateStr) return false;
    const diff = new Date(dateStr).getTime() - Date.now();
    return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
  };

  return (
    <AppLayout title="My Drivers" subtitle="Manage your company drivers">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Users, label: "Total", value: stats.total, color: "text-primary", bg: "bg-primary/10" },
          { icon: UserCheck, label: "Active", value: stats.active, color: "text-accent", bg: "bg-accent/10" },
          { icon: Clock, label: "Inactive", value: stats.inactive, color: "text-muted-foreground", bg: "bg-secondary/50" },
          { icon: AlertTriangle, label: "Expiring Docs", value: stats.expiring, color: "text-destructive", bg: "bg-destructive/10" },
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
          <Input placeholder="Search drivers..." className="pl-9 bg-secondary/50 border-border/30 h-9" value={search} onChange={e => setSearch(e.target.value)} />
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
              <DropdownMenuItem onClick={() => setStatusFilter("active")}>Active</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("inactive")}>Inactive</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="text-xs" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Driver
          </Button>
        </div>
      </div>

      {/* Loading / Empty */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-xl p-10 text-center animate-fade-in">
          <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">{drivers.length === 0 ? "No drivers yet. Add your first driver!" : "No drivers match your search."}</p>
          {drivers.length === 0 && (
            <Button size="sm" className="mt-3 text-xs" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5 mr-1" /> Add First Driver
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((driver, i) => {
            const assignedTruck = getAssignedTruck(driver.id);
            return (
              <div key={driver.id} className="glass rounded-xl p-4 hover:border-primary/20 transition-all animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                      {driver.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">{driver.full_name}</h3>
                      <p className="text-[10px] text-muted-foreground">{driver.email || "No email"}</p>
                    </div>
                  </div>
                  <StatusBadge status={driver.status} />
                </div>

                <div className="space-y-1.5 text-xs mb-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><FileText className="h-3 w-3" /> License</span>
                    <span className="font-medium">{driver.license_type}</span>
                  </div>
                  {driver.license_expiry && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Expires</span>
                      <span className={`font-medium ${isExpiringSoon(driver.license_expiry) ? "text-destructive" : ""}`}>
                        {driver.license_expiry}
                        {isExpiringSoon(driver.license_expiry) && <AlertTriangle className="h-3 w-3 inline ml-1" />}
                      </span>
                    </div>
                  )}
                  {driver.adr_certified && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground flex items-center gap-1"><Shield className="h-3 w-3" /> ADR</span>
                      <span className="text-accent font-medium">Certified</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-1"><Truck className="h-3 w-3" /> Truck</span>
                    <span className="font-mono text-primary">{assignedTruck ? `${assignedTruck.plate_number}` : "—"}</span>
                  </div>
                </div>

                {driver.phone && (
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1 mb-3">
                    <Phone className="h-3 w-3" /> {driver.phone}
                  </div>
                )}

                <div className="flex gap-1.5 pt-3 border-t border-border/20">
                  <Button variant="outline" size="sm" className="flex-1 text-[10px] h-7 border-border/30" onClick={() => { setAssignDriverId(driver.id); setSelectedTruckId(""); setAssignModalOpen(true); }}>
                    <Truck className="h-3 w-3 mr-1" /> Assign
                  </Button>
                  <Button variant="outline" size="sm" className="text-[10px] h-7 border-border/30 px-2" onClick={() => openEdit(driver)}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm" className="text-[10px] h-7 border-border/30 px-2 text-destructive hover:text-destructive" onClick={() => handleDelete(driver.id, driver.full_name)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Driver Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[95vw] max-w-md bg-background border-border/30 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{editingId ? "Edit Driver" : "Add New Driver"}</DialogTitle>
            <DialogDescription className="text-xs">Fill in driver details and documents.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <Label className="text-xs">Full Name *</Label>
              <Input placeholder="e.g. Erik Müller" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Email</Label>
                <Input type="email" placeholder="driver@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Phone</Label>
                <Input placeholder="+49 170 123456" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">License Type</Label>
                <Select value={form.license_type} onValueChange={v => setForm({ ...form, license_type: v })}>
                  <SelectTrigger className="bg-secondary/30 border-border/30 mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
                    <SelectItem value="CE">CE</SelectItem>
                    <SelectItem value="C1">C1</SelectItem>
                    <SelectItem value="C1E">C1E</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">License Expiry</Label>
                <Input type="date" value={form.license_expiry} onChange={e => setForm({ ...form, license_expiry: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">CPC Expiry</Label>
                <Input type="date" value={form.cpc_expiry} onChange={e => setForm({ ...form, cpc_expiry: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Medical Expiry</Label>
                <Input type="date" value={form.medical_expiry} onChange={e => setForm({ ...form, medical_expiry: e.target.value })} className="bg-secondary/30 border-border/30 mt-1" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.adr_certified} onCheckedChange={v => setForm({ ...form, adr_certified: v })} />
              <Label className="text-xs">ADR Certified (Dangerous Goods)</Label>
            </div>
            <Button className="w-full text-xs" disabled={saving || !form.full_name.trim()} onClick={handleSave}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
              {editingId ? "Update Driver" : "Add Driver"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Assign Truck Modal */}
      <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
        <DialogContent className="w-[95vw] max-w-sm bg-background border-border/30">
          <DialogHeader>
            <DialogTitle className="text-base">Assign Truck</DialogTitle>
            <DialogDescription className="text-xs">Select a truck to assign to this driver.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <Select value={selectedTruckId} onValueChange={setSelectedTruckId}>
              <SelectTrigger className="bg-secondary/30 border-border/30"><SelectValue placeholder="Select a truck" /></SelectTrigger>
              <SelectContent>
                {trucks.map(t => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.plate_number} — {t.model} {t.assigned_driver_id && t.assigned_driver_id !== assignDriverId ? "(assigned)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="w-full text-xs" disabled={!selectedTruckId} onClick={handleAssign}>
              Assign Truck
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}