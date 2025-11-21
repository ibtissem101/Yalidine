import React, { useEffect, useRef } from "react";
import L from "leaflet";

export interface MapPath {
  coordinates: Array<[number, number]>;
  color?: string;
  weight?: number;
  dashArray?: string; // e.g., '5, 10' for dashed lines
  opacity?: number;
}

export interface MapPolygon {
  coordinates: Array<[number, number]>;
  color?: string;
  fillColor?: string;
  fillOpacity?: number;
  label?: string;
}

interface MapProps {
  center: [number, number];
  zoom: number;
  markers?: Array<{
    lat: number;
    lng: number;
    title: string;
    type?:
      | "parcel"
      | "courier"
      | "hub"
      | "agency"
      | "warehouse"
      | "distribution"
      | "microhub";
    id?: string;
  }>;
  paths?: MapPath[];
  polygons?: MapPolygon[];
  onMarkerClick?: (id: string) => void;
  className?: string;
}

const LeafletMap: React.FC<MapProps> = ({
  center,
  zoom,
  markers = [],
  paths = [],
  polygons = [],
  onMarkerClick,
  className,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const pathsRef = useRef<L.Polyline[]>([]);
  const polygonsRef = useRef<L.Polygon[]>([]);

  // Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        attributionControl: false,
        zoomControl: false,
      }).setView(center, zoom);

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        {
          subdomains: "abcd",
          maxZoom: 20,
        }
      ).addTo(mapInstanceRef.current);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Updates
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // 1. Update Markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    markers.forEach((m) => {
      let color = "#10b981"; // Default Green (Parcel)
      let size = 10;
      let icon = "📦"; // Default parcel emoji

      if (m.type === "courier") {
        color = "#f97316"; // Orange
        size = 14;
        icon = "🚚";
      } else if (m.type === "hub") {
        color = "#3b82f6"; // Blue
        size = 18;
        icon = "🏢";
      } else if (m.type === "agency") {
        color = "#8b5cf6"; // Purple
        size = 14;
        icon = "🏪";
      } else if (m.type === "warehouse") {
        color = "#06b6d4"; // Cyan
        size = 16;
        icon = "🏭";
      } else if (m.type === "distribution") {
        color = "#ec4899"; // Pink
        size = 17;
        icon = "📍";
      } else if (m.type === "microhub") {
        color = "#84cc16"; // Lime
        size = 12;
        icon = "🏠";
      }

      const markerIcon = L.divIcon({
        className: "custom-div-icon",
        html: `<div style="
                background-color: ${color}; 
                width: ${size + 8}px; 
                height: ${size + 8}px; 
                border-radius: 50%; 
                border: 3px solid white; 
                box-shadow: 0 2px 6px rgba(0,0,0,0.4); 
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: ${size - 2}px;
            ">${icon}</div>`,
        iconSize: [size + 8, size + 8],
        iconAnchor: [(size + 8) / 2, (size + 8) / 2],
      });

      const marker = L.marker([m.lat, m.lng], { icon: markerIcon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(m.title);

      if (m.id && onMarkerClick) {
        marker.on("click", () => onMarkerClick(m.id!));
      }

      markersRef.current.push(marker);
    });

    // 2. Update Paths
    pathsRef.current.forEach((p) => p.remove());
    pathsRef.current = [];

    paths.forEach((p) => {
      if (p.coordinates.length > 1) {
        const polyline = L.polyline(p.coordinates, {
          color: p.color || "#f97316",
          weight: p.weight || 3,
          opacity: p.opacity || 0.8,
          dashArray: p.dashArray,
          lineCap: "round",
        }).addTo(mapInstanceRef.current!);
        pathsRef.current.push(polyline);
      }
    });

    // 3. Update Polygons (Warehouse Zones)
    polygonsRef.current.forEach((p) => p.remove());
    polygonsRef.current = [];

    polygons.forEach((p) => {
      const polygon = L.polygon(p.coordinates, {
        color: p.color || "#64748b",
        weight: 1,
        fillColor: p.fillColor || "#94a3b8",
        fillOpacity: p.fillOpacity || 0.2,
      }).addTo(mapInstanceRef.current!);

      if (p.label) {
        polygon.bindTooltip(p.label, {
          permanent: true,
          direction: "center",
          className:
            "bg-transparent border-none shadow-none font-bold text-slate-500 text-[10px]",
        });
      }

      polygonsRef.current.push(polygon);
    });
  }, [markers, center, paths, polygons, onMarkerClick]);

  return (
    <div
      ref={mapContainerRef}
      className={`w-full h-full rounded-lg overflow-hidden z-0 ${
        className || ""
      }`}
    />
  );
};

export default LeafletMap;
