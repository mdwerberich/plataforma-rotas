"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, ChevronLeft, ChevronRight, List, Calendar as CalendarIcon } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Reuniao } from "@/types";

const MOCK_REUNIOES: Reuniao[] = [
  { id: 1, titulo: "Reunião Ordinária do Comitê Gestor - Rota do Mel", tipo: "ordinaria", data: "2024-11-20", hora_inicio: "09:00", hora_fim: "12:00", local: "Sede do Polo - Quixadá, CE", polo_id: 1, polo_nome: "Polo Apícola do Sertão", pauta: "1. Aprovação das atas anteriores; 2. Relatório financeiro; 3. Planejamento 2025", created_at: "2024-11-01" },
  { id: 2, titulo: "Visita Técnica EMBRAPA - Avaliação de Colmeias", tipo: "tecnica", data: "2024-11-25", hora_inicio: "14:00", hora_fim: "17:00", local: "Apiário Modelo - Quixeramobim", polo_id: 1, polo_nome: "Polo Apícola do Sertão", created_at: "2024-11-05" },
  { id: 3, titulo: "Reunião de Planejamento 2025 - Polo Amazônico", tipo: "planejamento", data: "2024-12-05", hora_inicio: "10:00", local: "Câmara Municipal de Parintins", polo_id: 2, polo_nome: "Polo Ribeirinho do Médio Amazonas", created_at: "2024-11-10" },
  { id: 4, titulo: "Webinar - Boas Práticas em Apicultura", tipo: "tecnica", data: "2024-12-10", hora_inicio: "19:00", hora_fim: "21:00", link_virtual: "https://meet.google.com/abc-def-ghi", created_at: "2024-11-12" },
  { id: 5, titulo: "Assembleia Geral - COAPIMEL", tipo: "extraordinaria", data: "2024-12-15", hora_inicio: "08:00", hora_fim: "12:00", local: "Ginásio Municipal - Picos, PI", polo_id: 6, polo_nome: "Polo Apícola do Piauí", created_at: "2024-11-14" },
];

const TIPO_COLORS: Record<string, string> = {
  ordinaria: "bg-blue-100 text-blue-700",
  extraordinaria: "bg-orange-100 text-orange-700",
  tecnica: "bg-purple-100 text-purple-700",
  planejamento: "bg-green-100 text-green-700",
  outro: "bg-gray-100 text-gray-700",
};

function CalendarView({ reunioes }: { reunioes: Reuniao[] }) {
  const [currentDate, setCurrentDate] = useState(new Date(2024, 10, 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const MONTH_NAMES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  const DAY_NAMES = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

  const reunioesByDay: Record<number, Reuniao[]> = {};
  reunioes.forEach((r) => {
    const rDate = new Date(r.data);
    if (rDate.getFullYear() === year && rDate.getMonth() === month) {
      const day = rDate.getDate();
      if (!reunioesByDay[day]) reunioesByDay[day] = [];
      reunioesByDay[day].push(r);
    }
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <button onClick={() => setCurrentDate(new Date(year, month - 1))} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h3 className="font-semibold text-gray-900">{MONTH_NAMES[month]} {year}</h3>
        <button onClick={() => setCurrentDate(new Date(year, month + 1))} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-7 mb-2">
          {DAY_NAMES.map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-gray-500 py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayReunioes = reunioesByDay[day] || [];
            const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;
            return (
              <div key={day} className={`min-h-[60px] rounded-lg p-1 border ${isToday ? "border-green-500 bg-green-50" : "border-transparent hover:bg-gray-50"}`}>
                <div className={`text-xs font-medium mb-1 ${isToday ? "text-green-700" : "text-gray-700"}`}>{day}</div>
                {dayReunioes.slice(0, 2).map((r) => (
                  <Link key={r.id} href={`/reunioes/${r.id}`} className={`block text-xs rounded px-1 py-0.5 mb-0.5 truncate ${TIPO_COLORS[r.tipo] || "bg-gray-100 text-gray-700"}`} title={r.titulo}>
                    {r.hora_inicio} {r.titulo.slice(0, 12)}
                  </Link>
                ))}
                {dayReunioes.length > 2 && <p className="text-xs text-gray-400">+{dayReunioes.length - 2}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ReunioesPage() {
  const [view, setView] = useState<"calendar" | "list">("calendar");

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reuniões</h1>
          <p className="text-gray-500 text-sm mt-0.5">{MOCK_REUNIOES.length} reuniões agendadas</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button onClick={() => setView("calendar")} className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-sm font-medium transition ${view === "calendar" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}>
              <CalendarIcon className="w-3.5 h-3.5" />Calendário
            </button>
            <button onClick={() => setView("list")} className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-sm font-medium transition ${view === "list" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}>
              <List className="w-3.5 h-3.5" />Lista
            </button>
          </div>
          <Link href="/reunioes/nova" className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition">
            <Plus className="w-4 h-4" />
            Nova Reunião
          </Link>
        </div>
      </div>

      {view === "calendar" ? (
        <CalendarView reunioes={MOCK_REUNIOES} />
      ) : (
        <div className="space-y-3">
          {MOCK_REUNIOES.map((r) => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center gap-4 hover:shadow-md transition">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                <span className="text-lg font-bold text-green-800">{formatDate(r.data, "dd")}</span>
                <span className="text-xs text-green-600 uppercase">{formatDate(r.data, "MMM")}</span>
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/reunioes/${r.id}`} className="font-semibold text-gray-900 hover:text-green-700 transition truncate block">{r.titulo}</Link>
                <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                  <span>{r.hora_inicio}{r.hora_fim ? ` — ${r.hora_fim}` : ""}</span>
                  {r.local && <span>• {r.local}</span>}
                  {r.link_virtual && <span className="text-green-600">• Virtual</span>}
                </div>
                {r.polo_nome && <p className="text-xs text-gray-400 mt-0.5">{r.polo_nome}</p>}
              </div>
              <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${TIPO_COLORS[r.tipo] || ""}`}>
                {r.tipo}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
