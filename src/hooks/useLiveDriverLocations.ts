import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface DriverLocation {
  user_id: string;
  driver_id: string | null;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  updated_at: string;
}

/**
 * Hook that subscribes to real-time driver location updates.
 * Returns current locations and driver name mapping.
 */
export function useLiveDriverLocations() {
  const { user } = useAuth();
  const [locations, setLocations] = useState<DriverLocation[]>([]);
  const [driverNames, setDriverNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchLocations = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("driver_locations")
        .select("*");

      setLocations((data || []) as unknown as DriverLocation[]);

      // Fetch driver names
      const { data: drivers } = await supabase
        .from("drivers")
        .select("id, full_name");

      const names: Record<string, string> = {};
      (drivers || []).forEach((d: any) => { names[d.id] = d.full_name; });
      setDriverNames(names);
      setLoading(false);
    };

    fetchLocations();

    // Subscribe to realtime changes
    const channel = supabase
      .channel("driver-locations-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "driver_locations" },
        (payload) => {
          if (payload.eventType === "DELETE") {
            setLocations(prev => prev.filter(l => l.user_id !== (payload.old as any).user_id));
          } else {
            const newLoc = payload.new as unknown as DriverLocation;
            setLocations(prev => {
              const existing = prev.findIndex(l => l.user_id === newLoc.user_id);
              if (existing >= 0) {
                const updated = [...prev];
                updated[existing] = newLoc;
                return updated;
              }
              return [...prev, newLoc];
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return { locations, driverNames, loading };
}
