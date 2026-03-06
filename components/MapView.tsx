"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { WalkPoint } from "@/lib/types";

// Leafletデフォルトアイコンの修正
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
  center = [35.6762, 139.6503], // 東京
  zoom = 15,
  className = "",
  interactive = true,
  showRoute = true,
  routeColor = "#00FF88",
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  // マップ初期化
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

    // ダークテーマ用のCSSフィルター
    const tilePane = map.getPane("tilePane");
    if (tilePane) {
      tilePane.style.filter = "brightness(0.6) invert(1) contrast(3) hue-rotate(200deg) saturate(0.3) brightness(0.7)";
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ルートの描画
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
        weight: 4,
        opacity: 0.9,
      }).addTo(map);
    }
  }, [points, showRoute, routeColor]);

  // 現在地マーカー
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (markerRef.current) {
      markerRef.current.remove();
    }

    if (currentPos) {
      markerRef.current = L.circleMarker([currentPos.lat, currentPos.lng], {
        radius: 8,
        fillColor: "#00FF88",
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
