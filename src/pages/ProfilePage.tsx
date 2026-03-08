import { AppLayout } from "@/components/AppLayout";
import { User, Shield, Bell, MapPin, Truck, LogOut, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";

const ProfilePage = () => {
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);

  const handleAction = (label: string) => {
    toast.info(`${label} opened`, { description: "This feature will be available soon." });
  };

  const handleSignOut = () => {
    toast.success("Signed out successfully", { description: "Redirecting to login..." });
  };

  return (
    <AppLayout title="Profile" subtitle="Account settings">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Profile Header */}
        <div className="glass rounded-xl p-6 flex flex-col items-center text-center animate-fade-in">
          <div className="h-20 w-20 rounded-full gradient-primary flex items-center justify-center text-2xl font-bold text-primary-foreground mb-3">
            JD
          </div>
          <h2 className="text-lg font-bold font-display">John Doe</h2>
          <p className="text-xs text-muted-foreground">Fleet Manager</p>
          <p className="text-xs text-muted-foreground mt-1">ID: FL-0412</p>
          <Button size="sm" variant="outline" className="mt-3 border-primary/30 text-primary text-xs" onClick={() => handleAction("Edit Profile")}>
            Edit Profile
          </Button>
        </div>

        {/* Notifications Toggle */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "80ms" }}>
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Notifications</h3>
          </div>
          <div className="px-5 py-3.5 flex items-center justify-between border-b border-border/20">
            <span className="text-sm">Email notifications</span>
            <Switch checked={emailNotif} onCheckedChange={(v) => { setEmailNotif(v); toast.success(v ? "Email notifications enabled" : "Email notifications disabled"); }} />
          </div>
          <div className="px-5 py-3.5 flex items-center justify-between">
            <span className="text-sm">Push notifications</span>
            <Switch checked={pushNotif} onCheckedChange={(v) => { setPushNotif(v); toast.success(v ? "Push notifications enabled" : "Push notifications disabled"); }} />
          </div>
        </div>

        {/* Account Settings */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Account Settings</h3>
          </div>
          {[
            { icon: User, label: "Edit Profile" },
            { icon: Shield, label: "Security" },
            { icon: Bell, label: "Notification Preferences" },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors border-b border-border/20 last:border-0"
              onClick={() => handleAction(item.label)}
            >
              <span className="flex items-center gap-3 text-sm">
                <item.icon className="h-4 w-4 text-primary" />
                {item.label}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* Logistics Preferences */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "200ms" }}>
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Logistics Preferences</h3>
          </div>
          {[
            { icon: MapPin, label: "Default Routes" },
            { icon: Truck, label: "Preferred Carriers" },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors border-b border-border/20 last:border-0"
              onClick={() => handleAction(item.label)}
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
