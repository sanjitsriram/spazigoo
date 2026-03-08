import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Hook that sends the driver's GPS location to the backend every 30 seconds.
 * Only active when the user has the "driver" role.
 */
export function useDriverLocationTracker() {
  const { user, role } = useAuth();
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const latestPos = useRef<{ lat: number; lng: number; speed: number; heading: number; accuracy: number } | null>(null);

  useEffect(() => {
    if (!user || role !== "driver" || !navigator.geolocation) return;

    // Watch position continuously
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        latestPos.current = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speed: (pos.coords.speed || 0) * 3.6, // m/s -> km/h
          heading: pos.coords.heading || 0,
          accuracy: pos.coords.accuracy || 0,
        };
      },
      (err) => console.warn("GPS error:", err.message),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    // Send location every 30s
    const sendLocation = async () => {
      if (!latestPos.current) return;
      const { lat, lng, speed, heading, accuracy } = latestPos.current;

      // Get driver_id for this user
      const { data: driver } = await supabase
        .from("drivers")
        .select("id")
        .limit(1)
        .maybeSingle();

      await supabase.from("driver_locations").upsert({
        user_id: user.id,
        driver_id: driver?.id || null,
        lat,
        lng,
        speed: Math.round(speed),
        heading: Math.round(heading),
        accuracy: Math.round(accuracy),
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" } as any);
    };

    // Send immediately then every 30s
    sendLocation();
    intervalRef.current = setInterval(sendLocation, 30000);

    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [user, role]);
}
