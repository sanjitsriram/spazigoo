import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function Callback() {
  const navigate = useNavigate();

  useEffect(() => {
    console.log("Auth activity: Callback mounted, full URL:", window.location.href);
    console.log("Auth activity: Callback hash:", window.location.hash);
    console.log("Auth activity: Callback search:", window.location.search);
    const handleLogin = async () => {
      console.log("Auth activity: Callback handleLogin started");
      const { data, error } = await supabase.auth.getSession();
      console.log("Auth activity: Callback getSession result data user flag:", !!data?.session, "error:", error);

      if (data.session) {
        console.log("Auth activity: Callback session found, navigating to /");
        navigate("/");
      } else {
        console.log("Auth activity: Callback no session, navigating to /auth");
        navigate("/auth");
      }
    };

    handleLogin();
  }, [navigate]);

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <p className="text-muted-foreground animate-pulse">Signing you in...</p>
    </div>
  );
}
