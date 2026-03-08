import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { User, Shield, Bell, MapPin, Truck, LogOut, ChevronRight, Save, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

        {/* Notifications Toggle */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "80ms" }}>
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
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "100ms" }}>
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
