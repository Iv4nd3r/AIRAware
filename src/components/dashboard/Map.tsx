"use client";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  ZoomControl,
  LayersControl,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";

// --- Types ---
type OverlayLayer = {
  name: string;
  url: string;
  attribution: string;
  opacity?: number;
};

// --- LEGEND DEFINITIONS ---
// CSS Gradients matching OpenWeatherMap styles
const LEGENDS: Record<string, { gradient: string; labels: string[] }> = {
  "🌧️ Precipitation (Washout)": {
    gradient:
      "linear-gradient(to right, rgba(225, 200, 100, 0), rgba(200, 150, 150, 0), #7F00FF, #800080)",
    labels: ["0mm", "Rain", "Snow", "Extreme"],
  },
  "💨 Wind Speed (Transport)": {
    gradient:
      "linear-gradient(to right, rgba(255,255,255,0), #00ff00, #ffff00, #ff0000, #800080)",
    labels: ["0 m/s", "Calm", "Breezy", "Storm", "Hurricane"],
  },
  "🌡️ Pressure (Stagnation)": {
    gradient: "linear-gradient(to right, #0000FF, #00FFFF, #FFFF00, #FF0000)",
    labels: ["940 hPa", "Low", "Normal", "High (1080)"],
  },
  "☁️ Clouds": {
    gradient:
      "linear-gradient(to right, rgba(255,255,255,0), rgba(253, 253, 255, 1))",
    labels: ["0%", "Clear", "Cloudy", "100%"],
  },
};

// --- ICONS ---
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// --- HELPER COMPONENTS ---

// 1. Handles FlyTo Animation
const RecenterMap = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 13, { duration: 2 });
  }, [lat, lng, map]);
  return null;
};

// 2. Detects Layer Changes
const LayerDetector = ({
  onLayerChange,
}: {
  onLayerChange: (name: string) => void;
}) => {
  useMapEvents({
    overlayadd: (e) => onLayerChange(e.name),
    overlayremove: () => onLayerChange(""), // Clear if removed
  });
  return null;
};

// --- MAIN COMPONENT ---
export default function Map({ lat, lng }: { lat: number; lng: number }) {
  const [overlays, setOverlays] = useState<OverlayLayer[]>([]);
  const [activeLayer, setActiveLayer] = useState<string>("");

  // Fetch Layers Config
  useEffect(() => {
    fetch("https://server-one-clover.vercel.app/api/fetchOverlays")
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setOverlays(data);
          // Default to first layer active if available
          if (data.length > 0) setActiveLayer(data[0].name);
        }
      })
      .catch((err) => console.error("Failed to load map layers:", err));
  }, []);

  // Get Legend Data for Active Layer
  const currentLegend = LEGENDS[activeLayer];

  return (
    <div className="h-full w-full relative z-0">
      <MapContainer
        center={[lat, lng]}
        zoom={13}
        scrollWheelZoom={false}
        className="h-full w-full"
        style={{ background: "#1e293b" }}
        zoomControl={false}
      >
        <LayersControl position="bottomleft">
          <LayersControl.BaseLayer checked name="Dark Matter">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="&copy; Esri"
            />
          </LayersControl.BaseLayer>

          {overlays.map((layer, index) => (
            <LayersControl.Overlay
              checked={index === 0}
              name={layer.name}
              key={layer.name}
            >
              <TileLayer
                url={layer.url}
                attribution={layer.attribution}
                opacity={layer.opacity || 0.6}
              />
            </LayersControl.Overlay>
          ))}
        </LayersControl>

        {/* CONTROLS */}
        <ZoomControl position="bottomleft" />
        <LayerDetector onLayerChange={setActiveLayer} />
        <RecenterMap lat={lat} lng={lng} />
        <Marker position={[lat, lng]} icon={icon}>
          <Popup>
            <div className="text-slate-900 font-bold">Sensor Location</div>
          </Popup>
        </Marker>
      </MapContainer>

      {/* --- CUSTOM LEGEND BAR (Floating Overlay) --- */}
      {currentLegend && (
        <div className="absolute bottom-6 right-2 z-[1000] bg-slate-900/80 backdrop-blur-md p-3 rounded-lg border border-white/10 shadow-2xl w-64 animate-in slide-in-from-bottom-4">
          <div className="flex justify-between text-[10px] text-blue-200 mb-1 font-medium uppercase tracking-wider">
            <span>{activeLayer.split(" ")[1]} Intensity</span>
          </div>

          {/* The Gradient Bar */}
          <div
            className="h-3 w-full rounded-full mb-1 shadow-inner border border-white/10"
            style={{ background: currentLegend.gradient }}
          />

          {/* Labels */}
          <div className="flex justify-between text-[10px] text-white/60 font-mono">
            {currentLegend.labels.map((label, i) => (
              <span key={i}>{label}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
