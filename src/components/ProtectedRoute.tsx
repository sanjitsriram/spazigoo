import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { NameCollectionDialog } from "@/components/NameCollectionDialog";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, role, roleLoading } = useAuth();
  const [autoAssigning, setAutoAssigning] = useState(false);
  const [needsName, setNeedsName] = useState(false);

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
            // Check if user has a name from OAuth, if not ask for it
            const oauthName = user.user_metadata?.full_name || user.user_metadata?.name;
            if (!oauthName) {
              setNeedsName(true);
              setAutoAssigning(false);
            } else {
              window.location.reload();
            }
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

  // Ask name for OAuth users who don't have one
  if (needsName) {
    return (
      <NameCollectionDialog
        open={true}
        userId={user.id}
        onComplete={() => window.location.reload()}
      />
    );
  }

  // Only show name collection for email/password users without a role
  if (!role) {
    // For email users, auto-assign business role and ask for name if missing
    const hasName = user.user_metadata?.full_name || user.user_metadata?.name;
    if (!hasName) {
      return (
        <NameCollectionDialog
          open={true}
          userId={user.id}
          onComplete={() => {
            // Also assign role
            supabase
              .from("user_roles")
              .insert({ user_id: user.id, role: "business" as const })
              .then(() => window.location.reload());
          }}
        />
      );
    }
    // Has name but no role - just assign role
    supabase
      .from("user_roles")
      .insert({ user_id: user.id, role: "business" as const })
      .then(() => window.location.reload());

    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <OnboardingWizard />
      {children}
    </>
  );
}
