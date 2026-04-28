"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { ROTA_COLORS } from "@/lib/utils";
import type { Polo } from "@/types";

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

interface MapaRotasProps {
  polos: Polo[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  className?: string;
}

export default function MapaRotas({
  polos,
  center = [-14.235, -51.925],
  zoom = 4,
  height = "400px",
  className = "",
}: MapaRotasProps) {
  const rotaColorMap: Record<number, string> = {};
  polos.forEach((polo) => {
    if (!rotaColorMap[polo.rota_id]) {
      const idx = Object.keys(rotaColorMap).length % ROTA_COLORS.length;
      rotaColorMap[polo.rota_id] = ROTA_COLORS[idx];
    }
  });

  return (
    <div style={{ height }} className={`rounded-xl overflow-hidden ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ width: "100%", height: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={center} zoom={zoom} />
        {polos
          .filter((polo) => polo.lat && polo.lon)
          .map((polo) => (
            <CircleMarker
              key={polo.id}
              center={[polo.lat!, polo.lon!]}
              radius={10}
              pathOptions={{
                fillColor: rotaColorMap[polo.rota_id] || "#166534",
                fillOpacity: 0.85,
                color: "#fff",
                weight: 2,
              }}
            >
              <Popup>
                <div className="min-w-[180px]">
                  <p className="font-bold text-gray-900 mb-0.5">{polo.nome}</p>
                  {polo.rota_nome && (
                    <span
                      className="inline-block text-xs text-white px-2 py-0.5 rounded-full mb-2"
                      style={{ backgroundColor: rotaColorMap[polo.rota_id] || "#166534" }}
                    >
                      {polo.rota_nome}
                    </span>
                  )}
                  <div className="text-xs text-gray-600 space-y-0.5 mb-2">
                    <p>Sede: {polo.municipio_sede}, {polo.uf}</p>
                    <p>Projetos: {polo.projeto_count}</p>
                    <p>Status: {polo.status}</p>
                  </div>
                  <Link
                    href={`/polos/${polo.id}`}
                    className="text-xs text-green-700 font-medium hover:underline"
                  >
                    Ver Polo →
                  </Link>
                </div>
              </Popup>
            </CircleMarker>
          ))}
      </MapContainer>
    </div>
  );
}
