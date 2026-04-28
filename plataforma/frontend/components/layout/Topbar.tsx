"use client";

import { Menu, Bell, LogOut, User, ChevronDown } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth";
import { useRouter } from "next/navigation";

interface TopbarProps {
  onMenuClick: () => void;
  title?: string;
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const roleLabels: Record<string, string> = {
    admin_mdr: "Administrador MDR",
    coordenador: "Coordenador",
    comite_gestor: "Comitê Gestor",
    produtor: "Produtor",
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 sticky top-0 z-10">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="text-gray-500 hover:text-gray-800 p-1 rounded-lg hover:bg-gray-100 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        {title && (
          <h1 className="text-base font-semibold text-gray-800 hidden sm:block">
            {title}
          </h1>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <button className="relative p-2 text-gray-500 hover:text-gray-800 rounded-lg hover:bg-gray-100">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropOpen(!dropOpen)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-gray-100 transition"
          >
            <div className="w-7 h-7 bg-green-700 rounded-full flex items-center justify-center text-white text-xs font-semibold">
              {user?.nome?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-medium text-gray-900 leading-none">
                {user?.nome?.split(" ")[0]}
              </div>
              <div className="text-xs text-gray-500 leading-none mt-0.5">
                {roleLabels[user?.role ?? ""] ?? user?.role}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {dropOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-20 py-1">
                <Link
                  href="/configuracoes"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => setDropOpen(false)}
                >
                  <User className="w-4 h-4" />
                  Meu Perfil
                </Link>
                <hr className="my-1 border-gray-100" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
