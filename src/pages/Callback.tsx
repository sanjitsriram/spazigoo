import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function Callback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleLogin = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (data.session) {
        navigate("/");
      } else {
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
