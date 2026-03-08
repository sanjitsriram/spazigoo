import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import {
  User, Shield, Bell, LogOut, ChevronRight, Save, Pencil,
  Star, Truck, MapPin, Clock, CheckCircle2, Award, Calendar,
  FileText, Phone, TrendingUp, Fuel, Zap, Target, Medal,
  Route, Timer, Package, BarChart3, Upload, Eye, Camera,
  Mail, Hash, Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { LogoutConfirmDialog } from "@/components/LogoutConfirmDialog";
import { motion, AnimatePresence } from "framer-motion";

interface Profile {
  full_name: string | null;
  role: string | null;
  employee_id: string | null;
  avatar_url: string | null;
  email_notifications: boolean | null;
  push_notifications: boolean | null;
  email: string | null;
}

function ProgressRing({ value, max, label, size = 72, color = "stroke-primary" }: {
  value: number; max: number; label: string; size?: number; color?: string;
}) {
  const pct = Math.min((value / max) * 100, 100);
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-secondary" strokeWidth="5" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className={color} strokeWidth="5"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)" }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold font-display">{Math.round(pct)}%</span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground mt-1.5 font-medium">{label}</p>
    </div>
  );
}

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

const ProfilePage = () => {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [stats, setStats] = useState({ loads: 0, deliveries: 0, earnings: 0, bookings: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const roleLabels: Record<string, string> = {
    admin: "Admin", transport_company: "Transport Company", business: "Business", driver: "Driver",
  };
  const roleLabel = role ? roleLabels[role] || role : "No role";

  useEffect(() => { if (user) { fetchProfile(); fetchStats(); } }, [user]);

  const fetchProfile = async () => {
    const { data, error } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
    if (!error && data) {
      setProfile(data);
      setEditName(data.full_name || "");
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    if (!user) return;
    if (role === "transport_company") {
      const [loadsRes, bookingsRes] = await Promise.all([
        supabase.from("loads").select("id, status, rate").eq("company_id", user.id),
        supabase.from("bookings").select("id, status").eq("transport_company_id", user.id),
      ]);
      const loads = loadsRes.data || [];
      setStats({
        loads: loads.length,
        deliveries: loads.filter(l => l.status === "delivered").length,
        earnings: loads.reduce((s, l) => s + (Number(l.rate) || 0), 0),
        bookings: (bookingsRes.data || []).filter(b => b.status === "confirmed").length,
      });
    } else if (role === "business") {
      const { data } = await supabase.from("bookings").select("id, status, offered_price").eq("business_id", user.id);
      const bookings = data || [];
      setStats({
        loads: 0,
        bookings: bookings.length,
        deliveries: bookings.filter(b => b.status === "delivered").length,
        earnings: bookings.reduce((s, b) => s + (Number(b.offered_price) || 0), 0),
      });
    } else if (role === "driver") {
      const { data } = await supabase.from("loads").select("id, status, rate")
        .in("status", ["assigned", "picked_up", "in_transit", "delivered"]);
      const loads = data || [];
      setStats({
        loads: loads.length,
        deliveries: loads.filter(l => l.status === "delivered").length,
        earnings: loads.filter(l => l.status === "delivered").reduce((s, l) => s + (Number(l.rate) || 0), 0),
        bookings: 0,
      });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      full_name: editName,
    }).eq("user_id", user!.id);
    if (error) { toast.error("Failed to update profile"); }
    else { toast.success("Profile updated!"); setEditing(false); fetchProfile(); }
    setSaving(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2MB"); return; }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `avatars/${user!.id}.${ext}`;

    const { error: uploadError } = await supabase.storage.from("epod").upload(path, file, { upsert: true });
    if (uploadError) { toast.error("Upload failed"); setUploading(false); return; }

    const { data: { publicUrl } } = supabase.storage.from("epod").getPublicUrl(path);

    const { error: updateError } = await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("user_id", user!.id);
    if (updateError) { toast.error("Failed to save avatar"); }
    else { toast.success("Avatar updated!"); fetchProfile(); }
    setUploading(false);
  };

  const handleToggle = async (field: "email_notifications" | "push_notifications", value: boolean) => {
    const { error } = await supabase.from("profiles").update({ [field]: value }).eq("user_id", user!.id);
    if (!error) { setProfile((p) => p ? { ...p, [field]: value } : p); toast.success(value ? "Enabled" : "Disabled"); }
  };

  const handleSignOut = async () => { await signOut(); toast.success("Signed out"); navigate("/auth"); };

  const initials = (profile?.full_name || user?.email || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  if (loading) {
    return (
      <AppLayout title="Profile" subtitle="Account settings">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  const isDriver = role === "driver";
  const isTransport = role === "transport_company";
  const isBusiness = role === "business";

  return (
    <AppLayout title="Profile" subtitle="Account settings">
      <motion.div
        className="max-w-2xl mx-auto space-y-5"
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        {/* Profile Hero */}
        <motion.div variants={fadeUp} className="glass rounded-2xl overflow-hidden">
          <div className="h-20 sm:h-24 gradient-primary relative overflow-hidden">
            <div className="absolute inset-0 opacity-20" style={{
              backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 60%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.2) 0%, transparent 50%)",
            }} />
            {isDriver && (
              <div className="absolute bottom-3 right-3 flex items-center gap-1.5 glass rounded-full px-3 py-1 text-[10px] font-semibold">
                <Star className="h-3 w-3 fill-warning text-warning" /> 4.9 Rating
              </div>
            )}
          </div>
          <div className="px-4 sm:px-6 pb-5 -mt-12">
            <div className="flex items-end gap-4">
              <div className="relative group">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border-4 border-card shadow-xl ring-4 ring-primary/20" />
                ) : (
                  <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl gradient-primary flex items-center justify-center text-2xl sm:text-3xl font-bold text-primary-foreground border-4 border-card shadow-xl ring-4 ring-primary/20">
                    {initials}
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:scale-110 active:scale-95"
                >
                  {uploading ? (
                    <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </div>
              <div className="flex-1 min-w-0 pb-1">
                <AnimatePresence mode="wait">
                  {editing ? (
                    <motion.div
                      key="edit"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="space-y-2"
                    >
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-secondary/50 border-border/30 h-9 text-sm font-semibold"
                        placeholder="Full Name"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" className="gradient-primary text-primary-foreground text-xs h-8 press-scale" onClick={handleSave} disabled={saving}>
                          {saving ? <div className="h-3 w-3 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-1" /> : <Save className="h-3 w-3 mr-1" />}
                          Save
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs h-8 press-scale" onClick={() => { setEditing(false); setEditName(profile?.full_name || ""); }}>Cancel</Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="view"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                    >
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-bold font-display truncate">{profile?.full_name || "No name set"}</h2>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 shrink-0" onClick={() => setEditing(true)}>
                          <Pencil className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Role & Info Cards */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          <div className="glass rounded-xl p-3 flex items-center gap-3 press-scale cursor-default">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Briefcase className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground">Role</p>
              <p className="text-xs font-bold truncate">{roleLabel}</p>
            </div>
          </div>
          <div className="glass rounded-xl p-3 flex items-center gap-3 press-scale cursor-default">
            <div className="h-9 w-9 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <Hash className="h-4 w-4 text-accent" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground">Employee ID</p>
              <p className="text-xs font-bold truncate">{profile?.employee_id || "—"}</p>
            </div>
          </div>
          <div className="glass rounded-xl p-3 flex items-center gap-3 col-span-2 sm:col-span-1 press-scale cursor-default">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Mail className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground">Email</p>
              <p className="text-xs font-bold truncate">{user?.email}</p>
            </div>
          </div>
        </motion.div>

        {/* Performance Stats (role-specific) */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {(isDriver ? [
            { icon: Package, label: "Loads", value: String(stats.loads), color: "text-primary", bg: "bg-primary/10" },
            { icon: CheckCircle2, label: "Delivered", value: String(stats.deliveries), color: "text-accent", bg: "bg-accent/10" },
            { icon: TrendingUp, label: "Earnings", value: `€${stats.earnings > 1000 ? (stats.earnings / 1000).toFixed(1) + "K" : stats.earnings}`, color: "text-primary", bg: "bg-primary/10" },
            { icon: Star, label: "Rating", value: "4.9", color: "text-warning", bg: "bg-warning/10" },
          ] : isTransport ? [
            { icon: Truck, label: "Loads", value: String(stats.loads), color: "text-primary", bg: "bg-primary/10" },
            { icon: CheckCircle2, label: "Delivered", value: String(stats.deliveries), color: "text-accent", bg: "bg-accent/10" },
            { icon: TrendingUp, label: "Revenue", value: `€${stats.earnings > 1000 ? (stats.earnings / 1000).toFixed(1) + "K" : stats.earnings}`, color: "text-primary", bg: "bg-primary/10" },
            { icon: Package, label: "Bookings", value: String(stats.bookings), color: "text-warning", bg: "bg-warning/10" },
          ] : isBusiness ? [
            { icon: Package, label: "Bookings", value: String(stats.bookings), color: "text-primary", bg: "bg-primary/10" },
            { icon: CheckCircle2, label: "Delivered", value: String(stats.deliveries), color: "text-accent", bg: "bg-accent/10" },
            { icon: TrendingUp, label: "Spent", value: `€${stats.earnings > 1000 ? (stats.earnings / 1000).toFixed(1) + "K" : stats.earnings}`, color: "text-primary", bg: "bg-primary/10" },
            { icon: Star, label: "Reviews", value: "—", color: "text-warning", bg: "bg-warning/10" },
          ] : [
            { icon: Package, label: "Total", value: "—", color: "text-primary", bg: "bg-primary/10" },
            { icon: CheckCircle2, label: "Active", value: "—", color: "text-accent", bg: "bg-accent/10" },
            { icon: TrendingUp, label: "Revenue", value: "—", color: "text-primary", bg: "bg-primary/10" },
            { icon: Star, label: "Score", value: "—", color: "text-warning", bg: "bg-warning/10" },
          ]).map(({ icon: Icon, label, value, color, bg }, i) => (
            <motion.div
              key={label}
              className="glass rounded-xl p-3 sm:p-4 text-center card-hover"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <p className="text-lg font-bold font-display">{value}</p>
              <p className="text-[10px] text-muted-foreground">{label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Driver-specific sections */}
        {isDriver && (
          <>
            {/* Driver Scores */}
            <motion.div variants={fadeUp} className="glass rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold font-display">Driver Scores</h3>
                <Button variant="ghost" size="sm" className="text-xs text-primary h-7 press-scale" onClick={() => setStatsOpen(true)}>
                  <Eye className="h-3 w-3 mr-1" /> Details
                </Button>
              </div>
              <div className="flex items-center justify-around mb-4">
                <ProgressRing value={92} max={100} label="Safety" color="stroke-primary" />
                <ProgressRing value={88} max={100} label="Fuel Eff." color="stroke-warning" />
                <ProgressRing value={96} max={100} label="On-Time" color="stroke-accent" />
              </div>
              <div className="space-y-3">
                {[
                  { label: "Safety Score", value: 92 },
                  { label: "Fuel Efficiency", value: 88 },
                  { label: "Customer Rating", value: 98 },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-bold text-primary">{value}/100</span>
                    </div>
                    <Progress value={value} className="h-2" />
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Documents */}
            <motion.div variants={fadeUp} className="glass rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold font-display">Documents</h3>
                </div>
                <Button variant="ghost" size="sm" className="text-xs text-primary h-7 press-scale" onClick={() => toast.info("Upload coming soon!")}>
                  <Upload className="h-3 w-3 mr-1" /> Upload
                </Button>
              </div>
              <div className="space-y-2">
                {[
                  { name: "Driver License", status: "Valid", expiry: "Dec 2027", valid: true },
                  { name: "Medical Certificate", status: "Valid", expiry: "Jun 2026", valid: true },
                  { name: "ADR Certificate", status: "Expiring", expiry: "Apr 2026", valid: false },
                  { name: "CPC Card", status: "Valid", expiry: "Nov 2028", valid: true },
                ].map((doc) => (
                  <div key={doc.name} className="flex items-center justify-between bg-secondary/30 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 press-scale">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className={`h-4 w-4 shrink-0 ${doc.valid ? "text-primary" : "text-warning"}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{doc.name}</p>
                        <p className="text-[10px] text-muted-foreground">Exp: {doc.expiry}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                      doc.valid ? "bg-primary/10 text-primary" : "bg-warning/10 text-warning"
                    }`}>
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Achievements */}
            <motion.div variants={fadeUp} className="glass rounded-xl p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-4">
                <Medal className="h-4 w-4 text-warning" />
                <h3 className="text-sm font-semibold font-display">Achievements</h3>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { icon: Award, label: "Top Driver", desc: "Mar 2026", color: "text-warning", bg: "bg-warning/10" },
                  { icon: CheckCircle2, label: "200+ Trips", desc: "Milestone", color: "text-primary", bg: "bg-primary/10" },
                  { icon: Timer, label: "Zero Delays", desc: "30-day streak", color: "text-accent", bg: "bg-accent/10" },
                ].map(({ icon: Icon, label, desc, color, bg }, i) => (
                  <motion.div
                    key={label}
                    className="glass-subtle rounded-xl p-3 text-center card-hover"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.1, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                  >
                    <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
                      <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                    <p className="text-[10px] font-bold">{label}</p>
                    <p className="text-[9px] text-muted-foreground">{desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}

        {/* Notifications */}
        <motion.div variants={fadeUp} className="glass rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-border/30 flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Notifications</h3>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-border/20">
            <span className="text-sm">Email notifications</span>
            <Switch checked={profile?.email_notifications ?? true} onCheckedChange={(v) => handleToggle("email_notifications", v)} />
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between">
            <span className="text-sm">Push notifications</span>
            <Switch checked={profile?.push_notifications ?? true} onCheckedChange={(v) => handleToggle("push_notifications", v)} />
          </div>
        </motion.div>

        {/* Account */}
        <motion.div variants={fadeUp} className="glass rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-border/30 flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Account</h3>
          </div>
          {[
            { icon: Shield, label: "Security", action: () => toast.info("Security settings coming soon") },
            { icon: Bell, label: "Notification Preferences", action: () => toast.info("Preferences coming soon") },
          ].map((item) => (
            <button key={item.label}
              className="w-full flex items-center justify-between px-4 sm:px-5 py-3.5 hover:bg-secondary/30 transition-colors border-b border-border/20 last:border-0 press-scale"
              onClick={item.action}>
              <span className="flex items-center gap-3 text-sm">
                <item.icon className="h-4 w-4 text-primary" />
                {item.label}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </motion.div>

        <motion.div variants={fadeUp}>
          <LogoutConfirmDialog
            onConfirm={handleSignOut}
            trigger={
              <Button variant="outline" className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 press-scale">
                <LogOut className="h-4 w-4 mr-2" /> Sign Out
              </Button>
            }
          />
        </motion.div>
      </motion.div>

      {/* Stats Detail Dialog */}
      <Dialog open={statsOpen} onOpenChange={setStatsOpen}>
        <DialogContent className="sm:max-w-md max-w-[95vw]">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" /> Performance Breakdown
            </DialogTitle>
            <DialogDescription>Detailed driver performance metrics</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            {[
              { label: "Safety Score", value: 92, desc: "Smooth braking, speed compliance, lane discipline", color: "bg-primary" },
              { label: "Fuel Efficiency", value: 88, desc: "Eco-driving score, idle time minimization", color: "bg-warning" },
              { label: "On-Time Delivery", value: 96, desc: "Punctuality across all deliveries", color: "bg-accent" },
              { label: "Customer Satisfaction", value: 98, desc: "Based on shipper feedback & ratings", color: "bg-primary" },
              { label: "Vehicle Care", value: 90, desc: "Pre-trip checks, maintenance compliance", color: "bg-warning" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{item.label}</span>
                  <span className="font-bold text-primary">{item.value}%</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-2.5 overflow-hidden mb-1">
                  <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.value}%` }} />
                </div>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default ProfilePage;
