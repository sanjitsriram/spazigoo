import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { supabase } from "@/integrations/supabase/client";

const truckIcon = new L.DivIcon({
  html: `<div style="background: hsl(36 60% 48%); width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.3); transition: all 0.5s ease;">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
  </div>`,
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

interface DriverLocation {
  user_id: string;
  driver_id: string | null;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  updated_at: string;
}

interface LiveTrackingMapProps {
  driverLocations: DriverLocation[];
  driverNames?: Record<string, string>;
  className?: string;
  onDriverClick?: (driverId: string) => void;
}

export function LiveTrackingMap({ driverLocations, driverNames = {}, className, onDriverClick }: LiveTrackingMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!mapRef.current) return;
    
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        center: [50.0, 10.0],
        zoom: 5,
      });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png").addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const currentMarkerIds = new Set<string>();

    driverLocations.forEach(loc => {
      const id = loc.driver_id || loc.user_id;
      currentMarkerIds.add(id);
      const name = driverNames[id] || driverNames[loc.user_id] || "Driver";
      const speedKmh = Math.round(Number(loc.speed) || 0);
      const timeAgo = Math.round((Date.now() - new Date(loc.updated_at).getTime()) / 60000);
      const isStale = timeAgo > 10;

      const popupHtml = `
        <div style="font-family: system-ui; min-width: 140px;">
          <strong>${name}</strong><br/>
          <span style="color: #666; font-size: 12px;">${speedKmh} km/h · ${isStale ? `${timeAgo}m ago` : "Live"}</span>
        </div>
      `;

      if (markersRef.current.has(id)) {
        const marker = markersRef.current.get(id)!;
        marker.setLatLng([loc.lat, loc.lng]);
        marker.setPopupContent(popupHtml);
      } else {
        const marker = L.marker([loc.lat, loc.lng], { icon: truckIcon })
          .addTo(map)
          .bindPopup(popupHtml);
        if (onDriverClick) {
          marker.on("click", () => onDriverClick(id));
        }
        markersRef.current.set(id, marker);
      }
    });

    // Remove stale markers
    markersRef.current.forEach((marker, id) => {
      if (!currentMarkerIds.has(id)) {
        map.removeLayer(marker);
        markersRef.current.delete(id);
      }
    });

    // Fit bounds if we have locations
    if (driverLocations.length > 0) {
      const bounds = L.latLngBounds(driverLocations.map(l => [l.lat, l.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }

    return () => {};
  }, [driverLocations, driverNames]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersRef.current.clear();
      }
    };
  }, []);

  return (
    <div className={className}>
      <div ref={mapRef} className="h-full w-full rounded-xl" style={{ minHeight: 220 }} />
    </div>
  );
}
