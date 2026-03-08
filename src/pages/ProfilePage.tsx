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
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { LogoutConfirmDialog } from "@/components/LogoutConfirmDialog";
import { motion } from "framer-motion";

interface Profile {
  full_name: string | null;
  role: string | null;
  employee_id: string | null;
  avatar_url: string | null;
  cover_photo_url: string | null;
  email_notifications: boolean | null;
  push_notifications: boolean | null;
  email: string | null;
}

function ProgressRing({ value, max, label, size = 64, color = "stroke-primary" }: {
  value: number; max: number; label: string; size?: number; color?: string;
}) {
  const pct = Math.min((value / max) * 100, 100);
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-secondary" strokeWidth="4" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className={color} strokeWidth="4"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)" }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold font-display">{Math.round(pct)}%</span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-medium leading-tight text-center">{label}</p>
    </div>
  );
}

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

const ProfilePage = () => {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [stats, setStats] = useState({ loads: 0, deliveries: 0, earnings: 0, bookings: 0 });
  const [uploadingCover, setUploadingCover] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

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
    const { error } = await supabase.from("profiles").update({ full_name: editName }).eq("user_id", user!.id);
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

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Cover photo must be under 5MB"); return; }
    setUploadingCover(true);
    const ext = file.name.split(".").pop();
    const path = `covers/${user!.id}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("epod").upload(path, file, { upsert: true });
    if (uploadError) { toast.error("Upload failed"); setUploadingCover(false); return; }
    const { data: { publicUrl } } = supabase.storage.from("epod").getPublicUrl(path);
    const { error: updateError } = await supabase.from("profiles").update({ cover_photo_url: publicUrl } as any).eq("user_id", user!.id);
    if (updateError) { toast.error("Failed to save cover photo"); }
    else { toast.success("Cover photo updated!"); fetchProfile(); }
    setUploadingCover(false);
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

  const statCards = isDriver ? [
    { icon: Package, label: "Loads", value: String(stats.loads), bg: "bg-primary/10", color: "text-primary" },
    { icon: CheckCircle2, label: "Delivered", value: String(stats.deliveries), bg: "bg-accent/10", color: "text-accent" },
    { icon: TrendingUp, label: "Earnings", value: `€${stats.earnings > 1000 ? (stats.earnings / 1000).toFixed(1) + "K" : stats.earnings}`, bg: "bg-primary/10", color: "text-primary" },
    { icon: Star, label: "Rating", value: "4.9", bg: "bg-warning/10", color: "text-warning" },
  ] : isTransport ? [
    { icon: Truck, label: "Loads", value: String(stats.loads), bg: "bg-primary/10", color: "text-primary" },
    { icon: CheckCircle2, label: "Delivered", value: String(stats.deliveries), bg: "bg-accent/10", color: "text-accent" },
    { icon: TrendingUp, label: "Revenue", value: `€${stats.earnings > 1000 ? (stats.earnings / 1000).toFixed(1) + "K" : stats.earnings}`, bg: "bg-primary/10", color: "text-primary" },
    { icon: Package, label: "Bookings", value: String(stats.bookings), bg: "bg-warning/10", color: "text-warning" },
  ] : isBusiness ? [
    { icon: Package, label: "Bookings", value: String(stats.bookings), bg: "bg-primary/10", color: "text-primary" },
    { icon: CheckCircle2, label: "Delivered", value: String(stats.deliveries), bg: "bg-accent/10", color: "text-accent" },
    { icon: TrendingUp, label: "Spent", value: `€${stats.earnings > 1000 ? (stats.earnings / 1000).toFixed(1) + "K" : stats.earnings}`, bg: "bg-primary/10", color: "text-primary" },
    { icon: Star, label: "Reviews", value: "—", bg: "bg-warning/10", color: "text-warning" },
  ] : [
    { icon: Package, label: "Total", value: "—", bg: "bg-primary/10", color: "text-primary" },
    { icon: CheckCircle2, label: "Active", value: "—", bg: "bg-accent/10", color: "text-accent" },
    { icon: TrendingUp, label: "Revenue", value: "—", bg: "bg-primary/10", color: "text-primary" },
    { icon: Star, label: "Score", value: "—", bg: "bg-warning/10", color: "text-warning" },
  ];

  return (
    <AppLayout title="Profile" subtitle="Account settings">
      <motion.div
        className="max-w-2xl mx-auto space-y-4 pb-4"
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        {/* Profile Hero Card */}
        <motion.div variants={fadeUp} className="glass rounded-2xl overflow-hidden">
          {/* Banner */}
          <div className="h-28 sm:h-32 relative overflow-hidden group">
            {profile?.cover_photo_url ? (
              <img src={profile.cover_photo_url} alt="Cover" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 gradient-primary" />
            )}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(255,255,255,0.15)_0%,transparent_60%),radial-gradient(circle_at_80%_30%,rgba(255,255,255,0.1)_0%,transparent_50%)]" />
            <button
              onClick={() => coverInputRef.current?.click()}
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-card/60 backdrop-blur-sm text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-card/80 z-10"
              aria-label="Upload cover photo"
            >
              {uploadingCover ? (
                <div className="h-3.5 w-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
            </button>
            <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
            {isDriver && (
              <div className="absolute bottom-2 right-3 flex items-center gap-1.5 bg-card/70 backdrop-blur-sm rounded-full px-2.5 py-1 text-[10px] font-semibold text-foreground">
                <Star className="h-3 w-3 fill-warning text-warning" /> 4.9 Rating
              </div>
            )}
          </div>

          {/* Avatar + Name Section */}
          <div className="px-4 sm:px-6 pb-5 -mt-12 sm:-mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
              {/* Avatar */}
              <div className="relative shrink-0 mx-auto sm:mx-0">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Avatar"
                    className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border-[3px] border-card shadow-lg"
                  />
                ) : (
                  <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl gradient-primary flex items-center justify-center text-xl sm:text-2xl font-bold text-primary-foreground border-[3px] border-card shadow-lg">
                    {initials}
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-transform"
                  aria-label="Upload avatar"
                >
                  {uploading ? (
                    <div className="h-3.5 w-3.5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  )}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </div>

              {/* Name + Email */}
              <div className="flex-1 min-w-0 pb-0.5 pt-2 sm:pt-0 text-center sm:text-left">
                {editing ? (
                  <div className="space-y-2">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="bg-secondary/50 border-border/40 h-9 text-sm font-semibold"
                      placeholder="Full Name"
                      autoFocus
                    />
                    <div className="flex justify-center sm:justify-start gap-2">
                      <Button size="sm" className="gradient-primary text-primary-foreground text-xs h-8 press-scale" onClick={handleSave} disabled={saving}>
                        {saving ? <div className="h-3 w-3 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-1" /> : <Save className="h-3 w-3 mr-1" />}
                        Save
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs h-8 press-scale" onClick={() => { setEditing(false); setEditName(profile?.full_name || ""); }}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-center sm:justify-start gap-1.5">
                      <h2 className="text-base sm:text-lg font-bold font-display truncate leading-tight max-w-[220px] sm:max-w-full">
                        {profile?.full_name || "No name set"}
                      </h2>
                      <button
                        onClick={() => setEditing(true)}
                        className="shrink-0 h-6 w-6 rounded-md flex items-center justify-center hover:bg-secondary/50 transition-colors"
                      >
                        <Pencil className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5 max-w-[260px] sm:max-w-full mx-auto sm:mx-0">{user?.email}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Info Cards */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {[
            { icon: Briefcase, label: "Role", value: roleLabel, bg: "bg-primary/10", color: "text-primary" },
            { icon: Hash, label: "Employee ID", value: profile?.employee_id || "—", bg: "bg-accent/10", color: "text-accent" },
            { icon: Mail, label: "Email", value: user?.email || "—", bg: "bg-primary/10", color: "text-primary" },
          ].map((item, i) => (
            <div
              key={item.label}
              className={`glass rounded-xl p-3 flex items-center gap-2.5 ${i === 2 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <div className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg ${item.bg} flex items-center justify-center shrink-0`}>
                <item.icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${item.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground leading-tight">{item.label}</p>
                <p className="text-xs font-semibold truncate leading-tight mt-0.5">{item.value}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Performance Stats */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {statCards.map(({ icon: Icon, label, value, color, bg }, i) => (
            <motion.div
              key={label}
              className="glass rounded-xl p-3 sm:p-4 text-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 + i * 0.05, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg ${bg} flex items-center justify-center mx-auto mb-1.5`}>
                <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${color}`} />
              </div>
              <p className="text-base sm:text-lg font-bold font-display leading-tight">{value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Driver-specific sections */}
        {isDriver && (
          <>
            {/* Driver Scores */}
            <motion.div variants={fadeUp} className="glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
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
              <div className="space-y-2.5">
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
                    <Progress value={value} className="h-1.5" />
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Documents */}
            <motion.div variants={fadeUp} className="glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold font-display">Documents</h3>
                </div>
                <Button variant="ghost" size="sm" className="text-xs text-primary h-7 press-scale" onClick={() => toast.info("Upload coming soon!")}>
                  <Upload className="h-3 w-3 mr-1" /> Upload
                </Button>
              </div>
              <div className="space-y-1.5">
                {[
                  { name: "Driver License", status: "Valid", expiry: "Dec 2027", valid: true },
                  { name: "Medical Certificate", status: "Valid", expiry: "Jun 2026", valid: true },
                  { name: "ADR Certificate", status: "Expiring", expiry: "Apr 2026", valid: false },
                  { name: "CPC Card", status: "Valid", expiry: "Nov 2028", valid: true },
                ].map((doc) => (
                  <div key={doc.name} className="flex items-center justify-between bg-secondary/30 rounded-lg px-3 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className={`h-3.5 w-3.5 shrink-0 ${doc.valid ? "text-primary" : "text-warning"}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{doc.name}</p>
                        <p className="text-[10px] text-muted-foreground leading-tight">Exp: {doc.expiry}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                      doc.valid ? "bg-primary/10 text-primary" : "bg-warning/10 text-warning"
                    }`}>
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Achievements */}
            <motion.div variants={fadeUp} className="glass rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Medal className="h-4 w-4 text-warning" />
                <h3 className="text-sm font-semibold font-display">Achievements</h3>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: Award, label: "Top Driver", desc: "Mar 2026", color: "text-warning", bg: "bg-warning/10" },
                  { icon: CheckCircle2, label: "200+ Trips", desc: "Milestone", color: "text-primary", bg: "bg-primary/10" },
                  { icon: Timer, label: "Zero Delays", desc: "30-day streak", color: "text-accent", bg: "bg-accent/10" },
                ].map(({ icon: Icon, label, desc, color, bg }, i) => (
                  <motion.div
                    key={label}
                    className="glass-subtle rounded-xl p-2.5 sm:p-3 text-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
                  >
                    <div className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg ${bg} flex items-center justify-center mx-auto mb-1.5`}>
                      <Icon className={`h-4 w-4 ${color}`} />
                    </div>
                    <p className="text-[10px] font-bold leading-tight">{label}</p>
                    <p className="text-[9px] text-muted-foreground leading-tight">{desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}

        {/* Notifications */}
        <motion.div variants={fadeUp} className="glass rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border/30 flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Notifications</h3>
          </div>
          <div className="px-4 py-3 flex items-center justify-between border-b border-border/20">
            <span className="text-sm">Email notifications</span>
            <Switch checked={profile?.email_notifications ?? true} onCheckedChange={(v) => handleToggle("email_notifications", v)} />
          </div>
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm">Push notifications</span>
            <Switch checked={profile?.push_notifications ?? true} onCheckedChange={(v) => handleToggle("push_notifications", v)} />
          </div>
        </motion.div>

        {/* Account */}
        <motion.div variants={fadeUp} className="glass rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border/30 flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Account</h3>
          </div>
          {[
            { icon: Shield, label: "Security", action: () => toast.info("Security settings coming soon") },
            { icon: Bell, label: "Notification Preferences", action: () => toast.info("Preferences coming soon") },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/30 transition-colors border-b border-border/20 last:border-0 press-scale"
              onClick={item.action}
            >
              <span className="flex items-center gap-2.5 text-sm">
                <item.icon className="h-4 w-4 text-primary" />
                {item.label}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </motion.div>

        {/* Sign Out */}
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

        {/* Bottom spacer for mobile nav */}
        <div className="h-2" />
      </motion.div>

      {/* Stats Detail Dialog */}
      <Dialog open={statsOpen} onOpenChange={setStatsOpen}>
        <DialogContent className="sm:max-w-md max-w-[92vw] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" /> Performance Breakdown
            </DialogTitle>
            <DialogDescription>Detailed driver performance metrics</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-1">
            {[
              { label: "Safety Score", value: 92, desc: "Smooth braking, speed compliance", color: "bg-primary" },
              { label: "Fuel Efficiency", value: 88, desc: "Eco-driving, idle time minimization", color: "bg-warning" },
              { label: "On-Time Delivery", value: 96, desc: "Punctuality across deliveries", color: "bg-accent" },
              { label: "Customer Satisfaction", value: 98, desc: "Based on shipper feedback", color: "bg-primary" },
              { label: "Vehicle Care", value: 90, desc: "Pre-trip checks, maintenance", color: "bg-warning" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium">{item.label}</span>
                  <span className="font-bold text-primary">{item.value}%</span>
                </div>
                <div className="bg-secondary/50 rounded-full h-2 overflow-hidden mb-0.5">
                  <div className={`h-full rounded-full ${item.color} transition-all duration-700`} style={{ width: `${item.value}%` }} />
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
