"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Polo } from "@/types";

interface MapaPolosProps {
  polo: Polo;
  height?: string;
}

export default function MapaPolos({ polo, height = "350px" }: MapaPolosProps) {
  if (!polo.lat || !polo.lon) {
    return (
      <div
        style={{ height }}
        className="bg-gray-100 rounded-xl flex items-center justify-center text-gray-400"
      >
        Localização não disponível
      </div>
    );
  }

  return (
    <div style={{ height }} className="rounded-xl overflow-hidden">
      <MapContainer
        center={[polo.lat, polo.lon]}
        zoom={9}
        style={{ width: "100%", height: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarker
          center={[polo.lat, polo.lon]}
          radius={14}
          pathOptions={{
            fillColor: "#166534",
            fillOpacity: 0.9,
            color: "#fff",
            weight: 2,
          }}
        >
          <Popup>
            <p className="font-bold">{polo.nome}</p>
            <p className="text-xs text-gray-600">{polo.municipio_sede}, {polo.uf}</p>
          </Popup>
        </CircleMarker>
      </MapContainer>
    </div>
  );
}
