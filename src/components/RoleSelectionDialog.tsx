import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Shield, Truck, Package, UserCheck } from "lucide-react";
import type { AppRole } from "@/contexts/AuthContext";

const roles: { value: AppRole; label: string; icon: any; desc: string }[] = [
  { value: "admin", label: "Admin", icon: Shield, desc: "Manage the platform" },
  { value: "transport_company", label: "Transport Co.", icon: Truck, desc: "Provide trucks & capacity" },
  { value: "business", label: "MSME", icon: Package, desc: "Ship goods (small scale)" },
  { value: "driver", label: "Driver", icon: UserCheck, desc: "Deliver goods" },
];

interface RoleSelectionDialogProps {
  open: boolean;
  userId: string;
  onRoleSelected: () => void;
}

export function RoleSelectionDialog({ open, userId, onRoleSelected }: RoleSelectionDialogProps) {
  const [selectedRole, setSelectedRole] = useState<AppRole>("business");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: userId, role: selectedRole });
      if (error) throw error;
      toast.success("Role assigned!", { description: `You're set up as ${roles.find(r => r.value === selectedRole)?.label}` });
      onRoleSelected();
    } catch (error: any) {
      toast.error(error.message || "Failed to assign role");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="w-[92vw] max-w-[400px] border-border/40 bg-card [&>button]:hidden">
        <DialogTitle className="text-lg font-bold font-display text-center">Choose Your Role</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground text-center">
          Select how you'll use Spazigo. This determines your dashboard and features.
        </DialogDescription>

        <div className="grid grid-cols-2 gap-2 mt-2">
          {roles.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setSelectedRole(r.value)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs transition-all ${
                selectedRole === r.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/30 bg-secondary/30 text-muted-foreground hover:border-primary/30"
              }`}
            >
              <r.icon className="h-5 w-5" />
              <span className="font-medium">{r.label}</span>
              <span className="text-[10px] opacity-70">{r.desc}</span>
            </button>
          ))}
        </div>

        <Button
          className="w-full gradient-primary text-primary-foreground glow-primary h-11 mt-2"
          onClick={handleConfirm}
          disabled={loading}
        >
          {loading ? "Setting up..." : "Continue"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
