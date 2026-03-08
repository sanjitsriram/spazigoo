import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import {
  User, Shield, Bell, LogOut, ChevronRight, Save, Pencil,
  Star, Truck, MapPin, Clock, CheckCircle2, Award, Calendar,
  FileText, Phone,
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

const ProfilePage = () => {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);

  const roleLabels: Record<string, string> = {
    admin: "Admin",
    transport_company: "Transport Company",
    business: "Business",
    driver: "Driver",
  };
  const roleLabel = role ? roleLabels[role] || role : "No role";

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user!.id)
      .single();

    if (!error && data) {
      setProfile(data);
      setEditName(data.full_name || "");
    }
    setLoading(false);
  };

  const handleSave = async () => {
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: editName })
      .eq("user_id", user!.id);

    if (error) {
      toast.error("Failed to update profile");
    } else {
      toast.success("Profile updated!");
      setEditing(false);
      fetchProfile();
    }
  };

  const handleToggle = async (field: "email_notifications" | "push_notifications", value: boolean) => {
    const { error } = await supabase
      .from("profiles")
      .update({ [field]: value })
      .eq("user_id", user!.id);

    if (!error) {
      setProfile((p) => p ? { ...p, [field]: value } : p);
      toast.success(value ? "Enabled" : "Disabled");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/auth");
  };

  const initials = (profile?.full_name || user?.email || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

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
      <div className="max-w-lg mx-auto space-y-6">
        {/* Profile Header */}
        <div className="glass rounded-xl p-6 flex flex-col items-center text-center animate-fade-in">
          <div className="h-20 w-20 rounded-full gradient-primary flex items-center justify-center text-2xl font-bold text-primary-foreground mb-3">
            {initials}
          </div>

          {editing ? (
            <div className="w-full space-y-3 mt-2">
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
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-bold font-display">{profile?.full_name || "No name set"}</h2>
              <p className="text-xs text-muted-foreground">{roleLabel}</p>
              <p className="text-xs text-muted-foreground mt-1">ID: {profile?.employee_id || "—"}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
              <Button size="sm" variant="outline" className="mt-3 border-primary/30 text-primary text-xs" onClick={() => setEditing(true)}>
                <Pencil className="h-3 w-3 mr-1" /> Edit Profile
              </Button>
            </>
          )}
        </div>

        {/* Driver-specific sections */}
        {isDriver && (
          <>
            {/* Performance Stats */}
            <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "60ms" }}>
              <div className="px-5 py-3 border-b border-border/30">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Performance</h3>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Star className="h-4 w-4 fill-warning text-warning" />
                      <span className="text-lg font-bold">4.9</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Rating</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-primary">96%</p>
                    <p className="text-[10px] text-muted-foreground">On-Time</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold">247</p>
                    <p className="text-[10px] text-muted-foreground">Deliveries</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Safety Score</span>
                    <span className="font-semibold text-primary">92/100</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Fuel Efficiency</span>
                    <span className="font-semibold">88/100</span>
                  </div>
                  <Progress value={88} className="h-2" />
                </div>
              </div>
            </div>

            {/* License & Vehicle */}
            <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "80ms" }}>
              <div className="px-5 py-3 border-b border-border/30">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">License & Vehicle</h3>
              </div>
              <div className="divide-y divide-border/20">
                {[
                  { icon: FileText, label: "License Type", value: "Class CE (EU)" },
                  { icon: Calendar, label: "License Expiry", value: "Dec 2027" },
                  { icon: Truck, label: "Assigned Vehicle", value: "MAN TGX 18.510 — T-045" },
                  { icon: MapPin, label: "Home Base", value: "Amsterdam Hub" },
                  { icon: Phone, label: "Emergency Contact", value: "+31 6 1234 5678" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center justify-between px-5 py-3.5">
                    <span className="flex items-center gap-3 text-sm">
                      <Icon className="h-4 w-4 text-primary" />
                      {label}
                    </span>
                    <span className="text-sm text-muted-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "100ms" }}>
              <div className="px-5 py-3 border-b border-border/30">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Achievements</h3>
              </div>
              <div className="p-5 grid grid-cols-3 gap-3">
                {[
                  { icon: Award, label: "Top Driver", desc: "Mar 2026", color: "text-warning" },
                  { icon: CheckCircle2, label: "200+ Deliveries", desc: "Milestone", color: "text-primary" },
                  { icon: Clock, label: "Zero Delays", desc: "30-day streak", color: "text-accent" },
                ].map(({ icon: Icon, label, desc, color }) => (
                  <div key={label} className="text-center bg-secondary/30 rounded-lg p-3">
                    <Icon className={`h-6 w-6 ${color} mx-auto mb-1`} />
                    <p className="text-[10px] font-semibold">{label}</p>
                    <p className="text-[9px] text-muted-foreground">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Notifications Toggle */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: isDriver ? "120ms" : "80ms" }}>
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Notifications</h3>
          </div>
          <div className="px-5 py-3.5 flex items-center justify-between border-b border-border/20">
            <span className="text-sm">Email notifications</span>
            <Switch
              checked={profile?.email_notifications ?? true}
              onCheckedChange={(v) => handleToggle("email_notifications", v)}
            />
          </div>
          <div className="px-5 py-3.5 flex items-center justify-between">
            <span className="text-sm">Push notifications</span>
            <Switch
              checked={profile?.push_notifications ?? true}
              onCheckedChange={(v) => handleToggle("push_notifications", v)}
            />
          </div>
        </div>

        {/* Account Settings */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: isDriver ? "140ms" : "100ms" }}>
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Account</h3>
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
