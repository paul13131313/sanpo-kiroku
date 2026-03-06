"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { WalkPoint } from "@/lib/types";

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

type MapViewProps = {
  points?: WalkPoint[];
  currentPos?: WalkPoint | null;
  center?: [number, number];
  zoom?: number;
  className?: string;
  interactive?: boolean;
  showRoute?: boolean;
  routeColor?: string;
};

export default function MapView({
  points = [],
  currentPos = null,
  center = [35.6762, 139.6503],
  zoom = 15,
  className = "",
  interactive = true,
  showRoute = true,
  routeColor = "#D73C3C",
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: false,
      attributionControl: true,
      dragging: interactive,
      touchZoom: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    // Ships Grid Journal風: 温かみのあるベージュトーン
    const tilePane = map.getPane("tilePane");
    if (tilePane) {
      tilePane.style.filter = "saturate(0.3) brightness(1.05) sepia(0.2) contrast(0.9)";
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !showRoute) return;

    if (polylineRef.current) {
      polylineRef.current.remove();
    }

    if (points.length > 1) {
      const latLngs = points.map((p) => [p.lat, p.lng] as [number, number]);
      polylineRef.current = L.polyline(latLngs, {
        color: routeColor,
        weight: 3,
        opacity: 0.85,
      }).addTo(map);
    }
  }, [points, showRoute, routeColor]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (markerRef.current) {
      markerRef.current.remove();
    }

    if (currentPos) {
      markerRef.current = L.circleMarker([currentPos.lat, currentPos.lng], {
        radius: 8,
        fillColor: "#D73C3C",
        fillOpacity: 1,
        color: "#fff",
        weight: 3,
      }).addTo(map);

      map.setView([currentPos.lat, currentPos.lng], map.getZoom());
    }
  }, [currentPos]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full ${className}`}
    />
  );
}
