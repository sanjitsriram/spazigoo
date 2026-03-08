import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { User } from "lucide-react";

interface NameCollectionDialogProps {
  open: boolean;
  userId: string;
  onComplete: () => void;
}

export function NameCollectionDialog({ open, userId, onComplete }: NameCollectionDialogProps) {
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setLoading(true);
    try {
      // Update profile
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim() })
        .eq("user_id", userId);
      if (error) throw error;

      // Also update auth metadata
      await supabase.auth.updateUser({
        data: { full_name: fullName.trim() },
      });

      toast.success("Welcome to Spazigo!", { description: "Your account is ready." });
      onComplete();
    } catch (error: any) {
      toast.error(error.message || "Failed to save name");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="w-[92vw] max-w-[400px] border-border/40 bg-card [&>button]:hidden">
        <DialogTitle className="text-lg font-bold font-display text-center">
          What's your name?
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground text-center">
          Tell us your name to personalise your experience.
        </DialogDescription>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="John Doe"
                className="pl-9 bg-secondary/50 border-border/30"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>
          <Button
            type="submit"
            className="w-full gradient-primary text-primary-foreground glow-primary h-11"
            disabled={loading || !fullName.trim()}
          >
            {loading ? "Setting up..." : "Continue"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
