import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { RoleSelectionDialog } from "@/components/RoleSelectionDialog";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, role, roleLoading } = useAuth();
  const [autoAssigning, setAutoAssigning] = useState(false);

  // Auto-assign MSME role for Google/Apple OAuth users who have no role
  useEffect(() => {
    if (!user || role || roleLoading || autoAssigning) return;

    const provider = user.app_metadata?.provider;
    if (provider === "google" || provider === "apple") {
      setAutoAssigning(true);
      supabase
        .from("user_roles")
        .insert({ user_id: user.id, role: "business" as const })
        .then(({ error }) => {
          if (error && !error.message.includes("duplicate")) {
            console.error("Auto role assignment failed:", error);
            setAutoAssigning(false);
          } else {
            window.location.reload();
          }
        });
    }
  }, [user, role, roleLoading, autoAssigning]);

  if (loading || roleLoading || autoAssigning) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Only show role selection for email/password users without a role
  if (!role) {
    return (
      <RoleSelectionDialog
        open={true}
        userId={user.id}
        onRoleSelected={() => {
          window.location.reload();
        }}
      />
    );
  }

  return (
    <>
      <OnboardingWizard />
      {children}
    </>
  );
}
