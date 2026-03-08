import { AppLayout } from "@/components/AppLayout";
import { User, Mail, Phone, Shield, Bell, MapPin, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

const ProfilePage = () => {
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
        </div>

        {/* Account Settings */}
        <div className="glass rounded-xl overflow-hidden animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="px-5 py-3 border-b border-border/30">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Account Settings</h3>
          </div>
          {[
            { icon: User, label: "Edit Profile" },
            { icon: Shield, label: "Security" },
            { icon: Bell, label: "Notifications" },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors border-b border-border/20 last:border-0"
            >
              <span className="flex items-center gap-3 text-sm">
                <item.icon className="h-4 w-4 text-primary" />
                {item.label}
              </span>
              <span className="text-muted-foreground text-xs">›</span>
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
            >
              <span className="flex items-center gap-3 text-sm">
                <item.icon className="h-4 w-4 text-primary" />
                {item.label}
              </span>
              <span className="text-muted-foreground text-xs">›</span>
            </button>
          ))}
        </div>

        <Button variant="outline" className="w-full border-destructive/30 text-destructive hover:bg-destructive/10">
          Sign Out
        </Button>
      </div>
    </AppLayout>
  );
};

export default ProfilePage;
