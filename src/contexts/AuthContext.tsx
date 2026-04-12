import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "admin" | "transport_company" | "business" | "driver";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  role: AppRole | null;
  roleLoading: boolean;
  signOut: () => Promise<void>;
  refreshRole: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  role: null,
  roleLoading: true,
  signOut: async () => {},
  refreshRole: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<AppRole | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  const fetchRole = async (userId: string) => {
    console.log("Auth activity: fetchRole for userId:", userId);
    setRoleLoading(true);
    try {
      // Priority order: admin > transport_company > driver > business
      const rolePriority: AppRole[] = ["admin", "transport_company", "driver", "business"];
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      
      if (data && data.length > 0) {
        const roles = data.map(r => r.role as AppRole);
        // Pick the highest priority role
        const bestRole = rolePriority.find(r => roles.includes(r)) ?? roles[0];
        setRole(bestRole);
      } else {
        setRole(null);
      }
    } finally {
      setRoleLoading(false);
    }
  };

  useEffect(() => {
    console.log("Auth activity: initializing AuthContext useEffect");
    console.log("URL:", import.meta.env.VITE_SUPABASE_URL);
    console.log("KEY:", import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        console.log("Auth activity: onAuthStateChange event:", _event, "session flag:", !!session);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        if (session?.user) {
          setRoleLoading(true);
          setTimeout(() => fetchRole(session.user.id), 0);
        } else {
          setRole(null);
          setRoleLoading(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log("Auth activity: initial getSession flag:", !!session);
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) {
        setRoleLoading(true);
        fetchRole(session.user.id);
      } else {
        setRoleLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const refreshRole = async () => {
    if (user) {
      await fetchRole(user.id);
    }
  };

  const signOut = async () => {
    console.log("Auth activity: signOut started");
    await supabase.auth.signOut();
    console.log("Auth activity: signOut completed");
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, role, roleLoading, signOut, refreshRole }}>
      {children}
    </AuthContext.Provider>
  );
}
