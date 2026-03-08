import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import {
  User, Shield, Bell, LogOut, ChevronRight, Save, Pencil,
  Star, Truck, MapPin, Clock, CheckCircle2, Award, Calendar,
  FileText, Phone, TrendingUp, Fuel, Zap, Target, Medal,
  Route, Timer, Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  full_name: string | null;
  role: string | null;
  employee_id: string | null;
  avatar_url: string | null;
  email_notifications: boolean | null;
  push_notifications: boolean | null;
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
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-secondary" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className={color} strokeWidth="5"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <p className="text-[10px] text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

const ProfilePage = () => {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);

  const roleLabels: Record<string, string> = {
    admin: "Admin", transport_company: "Transport Company", business: "Business", driver: "Driver",
  };
  const roleLabel = role ? roleLabels[role] || role : "No role";

  useEffect(() => { if (user) fetchProfile(); }, [user]);

  const fetchProfile = async () => {
    const { data, error } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
    if (!error && data) { setProfile(data); setEditName(data.full_name || ""); }
    setLoading(false);
  };

  const handleSave = async () => {
    const { error } = await supabase.from("profiles").update({ full_name: editName }).eq("user_id", user!.id);
    if (error) { toast.error("Failed to update profile"); }
    else { toast.success("Profile updated!"); setEditing(false); fetchProfile(); }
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

  return (
    <AppLayout title="Profile" subtitle="Account settings">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Profile Hero Card */}
        <div className="glass rounded-2xl overflow-hidden animate-fade-in">
          <div className="h-20 gradient-primary" />
          <div className="px-6 pb-6 -mt-10">
            <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center text-2xl font-bold text-primary-foreground border-4 border-card shadow-lg mb-3">
              {initials}
            </div>
            {editing ? (
              <div className="space-y-3 mt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">Full Name</Label>
                  <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="bg-secondary/50 border-border/30" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">Role</Label>
                  <Input value={roleLabel} disabled className="bg-secondary/50 border-border/30 opacity-60 cursor-not-allowed" />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 gradient-primary text-primary-foreground" onClick={handleSave}>
                    <Save className="h-4 w-4 mr-1" /> Save
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold font-display">{profile?.full_name || "No name set"}</h2>
                    <p className="text-xs text-muted-foreground">{roleLabel} · {profile?.employee_id || "—"}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
                  </div>
                  <Button size="sm" variant="outline" className="border-primary/30 text-primary text-xs" onClick={() => setEditing(true)}>
                    <Pencil className="h-3 w-3 mr-1" /> Edit
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Driver-specific sections */}
        {isDriver && (
          <>
            {/* Performance Bento */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in" style={{ animationDelay: "60ms" }}>
              {[
                { icon: Star, label: "Rating", value: "4.9", color: "text-warning", bg: "bg-warning/10" },
                { icon: Target, label: "On-Time", value: "96%", color: "text-primary", bg: "bg-primary/10" },
                { icon: Package, label: "Deliveries", value: "247", color: "text-accent", bg: "bg-accent/10" },
                { icon: Route, label: "Distance", value: "42K km", color: "text-primary", bg: "bg-primary/10" },
              ].map(({ icon: Icon, label, value, color, bg }) => (
                <div key={label} className="glass rounded-xl p-4 text-center">
                  <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
                    <Icon className={`h-4 w-4 ${color}`} />
                  </div>
                  <p className="text-lg font-bold font-display">{value}</p>
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>

            {/* Skills & Scores */}
            <div className="glass rounded-xl p-5 animate-fade-in" style={{ animationDelay: "100ms" }}>
              <h3 className="text-sm font-semibold font-display mb-4">Driver Scores</h3>
              <div className="flex items-center justify-around mb-4">
                <ProgressRing value={92} max={100} label="Safety" color="stroke-primary" />
                <ProgressRing value={88} max={100} label="Fuel Eff." color="stroke-warning" />
                <ProgressRing value={96} max={100} label="On-Time" color="stroke-accent" />
              </div>
              <div className="space-y-3">
                {[
                  { label: "Safety Score", value: 92, color: "" },
                  { label: "Fuel Efficiency", value: 88, color: "" },
                  { label: "Customer Rating", value: 98, color: "" },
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
            </div>

            {/* License & Vehicle — Modern Card */}
            <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "120ms" }}>
              <div className="px-5 py-3 border-b border-border/30 flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold font-display">License & Vehicle</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border/20">
                {[
                  { icon: FileText, label: "License", value: "Class CE (EU)" },
                  { icon: Calendar, label: "Expiry", value: "Dec 2027" },
                  { icon: Truck, label: "Vehicle", value: "MAN TGX 18.510" },
                  { icon: MapPin, label: "Home Base", value: "Amsterdam Hub" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 px-5 py-3.5 bg-card">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <p className="text-xs font-semibold">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className="glass rounded-xl p-5 animate-fade-in" style={{ animationDelay: "140ms" }}>
              <div className="flex items-center gap-2 mb-4">
                <Medal className="h-4 w-4 text-warning" />
                <h3 className="text-sm font-semibold font-display">Achievements</h3>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Award, label: "Top Driver", desc: "Mar 2026", color: "text-warning", bg: "bg-warning/10" },
                  { icon: CheckCircle2, label: "200+ Trips", desc: "Milestone", color: "text-primary", bg: "bg-primary/10" },
                  { icon: Timer, label: "Zero Delays", desc: "30-day streak", color: "text-accent", bg: "bg-accent/10" },
                ].map(({ icon: Icon, label, desc, color, bg }) => (
                  <div key={label} className="glass-subtle rounded-xl p-3.5 text-center">
                    <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
                      <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                    <p className="text-[10px] font-bold">{label}</p>
                    <p className="text-[9px] text-muted-foreground">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Notifications */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: isDriver ? "160ms" : "80ms" }}>
          <div className="px-5 py-3 border-b border-border/30 flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Notifications</h3>
          </div>
          <div className="px-5 py-3.5 flex items-center justify-between border-b border-border/20">
            <span className="text-sm">Email notifications</span>
            <Switch checked={profile?.email_notifications ?? true} onCheckedChange={(v) => handleToggle("email_notifications", v)} />
          </div>
          <div className="px-5 py-3.5 flex items-center justify-between">
            <span className="text-sm">Push notifications</span>
            <Switch checked={profile?.push_notifications ?? true} onCheckedChange={(v) => handleToggle("push_notifications", v)} />
          </div>
        </div>

        {/* Account */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: isDriver ? "180ms" : "100ms" }}>
          <div className="px-5 py-3 border-b border-border/30 flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold font-display">Account</h3>
          </div>
          {[
            { icon: Shield, label: "Security", action: () => toast.info("Security settings coming soon") },
            { icon: Bell, label: "Notification Preferences", action: () => toast.info("Preferences coming soon") },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors border-b border-border/20 last:border-0"
              onClick={item.action}
            >
              <span className="flex items-center gap-3 text-sm">
                <item.icon className="h-4 w-4 text-primary" />
                {item.label}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>

        <Button variant="outline" className="w-full border-destructive/30 text-destructive hover:bg-destructive/10" onClick={handleSignOut}>
          <LogOut className="h-4 w-4 mr-2" /> Sign Out
        </Button>
      </div>
    </AppLayout>
  );
};

export default ProfilePage;
