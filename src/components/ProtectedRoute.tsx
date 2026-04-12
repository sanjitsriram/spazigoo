import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { NameCollectionDialog } from "@/components/NameCollectionDialog";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState, useRef } from "react";

// Code-level fallback for profile creation since auth.users trigger can't attach
async function ensureProfileExists(userId: string, email: string | undefined, fullName: string | undefined) {
  const { data } = await supabase.from("profiles").select("id").eq("user_id", userId).maybeSingle();
  if (!data) {
    await supabase.from("profiles").insert({
      user_id: userId,
      full_name: fullName || "",
      email: email || "",
      employee_id: "FL-" + String(Math.floor(Math.random() * 9999)).padStart(4, "0"),
    });
  }
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, role, roleLoading, refreshRole } = useAuth();
  const [autoAssigning, setAutoAssigning] = useState(false);
  const [needsName, setNeedsName] = useState(false);
  const assigningRef = useRef(false);

  useEffect(() => {
    console.log("Auth activity: ProtectedRoute useEffect checking auth flag:", !!user, "role:", role, "roleLoading:", roleLoading, "assigning:", assigningRef.current);
    if (!user || role || roleLoading || assigningRef.current) return;

    assigningRef.current = true;
    setAutoAssigning(true);

    // Ensure profile exists (fallback for missing auth trigger)
    ensureProfileExists(
      user.id,
      user.email,
      user.user_metadata?.full_name || user.user_metadata?.name
    ).then(() =>
      supabase
        .from("user_roles")
        .insert({ user_id: user.id, role: "business" as const })
        .then(({ error }) => {
          console.log("Auth activity: Auto role assignment complete, error:", error);
          if (error && !error.message.includes("duplicate") && error.code !== "23505") {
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
            refreshRole().then(() => {
              setAutoAssigning(false);
              assigningRef.current = false;
            });
          }
        })
    );
  }, [user, role, roleLoading, refreshRole]);

  if (loading || roleLoading || autoAssigning) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/welcome" replace />;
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
