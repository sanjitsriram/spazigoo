import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { NameCollectionDialog } from "@/components/NameCollectionDialog";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState, useRef } from "react";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, role, roleLoading, refreshRole } = useAuth();
  const [autoAssigning, setAutoAssigning] = useState(false);
  const [needsName, setNeedsName] = useState(false);
  const assigningRef = useRef(false);

  useEffect(() => {
    if (!user || role || roleLoading || assigningRef.current) return;

    assigningRef.current = true;
    setAutoAssigning(true);

    supabase
      .from("user_roles")
      .insert({ user_id: user.id, role: "business" as const })
      .then(({ error }) => {
        if (error && !error.message.includes("duplicate")) {
          console.error("Auto role assignment failed:", error);
          assigningRef.current = false;
          setAutoAssigning(false);
          return;
        }
        const userName = user.user_metadata?.full_name || user.user_metadata?.name;
        if (!userName) {
          setNeedsName(true);
          setAutoAssigning(false);
        } else {
          // Refresh role via context instead of hard reload
          refreshRole().then(() => {
            setAutoAssigning(false);
            assigningRef.current = false;
          });
        }
      });
  }, [user, role, roleLoading, refreshRole]);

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

  if (needsName) {
    return (
      <NameCollectionDialog
        open={true}
        userId={user.id}
        onComplete={() => {
          setNeedsName(false);
          refreshRole();
        }}
      />
    );
  }

  if (!role) {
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
