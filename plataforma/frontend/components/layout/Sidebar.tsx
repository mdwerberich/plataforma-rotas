"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  Route,
  MapPin,
  FolderKanban,
  Users,
  ShoppingBag,
  Store,
  Headphones,
  Calendar,
  Newspaper,
  Settings,
  Settings2,
  ChevronDown,
  ChevronRight,
  Leaf,
  Globe,
  UserCog,
  Layers,
  Tags,
  Sprout,
  MapPinned,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth";

interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: NavItem[];
  roles?: string[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Mapa Geral", href: "/mapa", icon: Map },
  {
    label: "Governança",
    icon: Globe,
    children: [
      { label: "Rotas", href: "/rotas", icon: Route },
      { label: "Polos", href: "/polos", icon: MapPin },
    ],
  },
  {
    label: "Projetos",
    icon: FolderKanban,
    children: [
      { label: "Todos os Projetos", href: "/projetos", icon: FolderKanban },
      { label: "Propostas", href: "/projetos?status=proposta", icon: FolderKanban },
      { label: "Monitoramento", href: "/projetos?status=em_andamento", icon: FolderKanban },
    ],
  },
  {
    label: "Atores & Mercado",
    icon: Users,
    children: [
      { label: "Atores", href: "/atores", icon: Users, roles: ["admin_mdr", "coordenador"] },
      { label: "Produtos", href: "/produtos", icon: ShoppingBag },
      { label: "Bolsa de Negócios", href: "/bolsa", icon: Store },
    ],
  },
  {
    label: "Comunicação",
    icon: Headphones,
    children: [
      { label: "Atendimentos", href: "/atendimentos", icon: Headphones },
      { label: "Reuniões", href: "/reunioes", icon: Calendar },
      { label: "Publicações", href: "/publicacoes", icon: Newspaper },
    ],
  },
  {
    label: "Administração",
    icon: Settings2,
    roles: ["admin_mdr"],
    children: [
      { label: "Usuários", href: "/configuracoes?tab=usuarios", icon: UserCog },
      { label: "Eixos", href: "/configuracoes?tab=eixos", icon: Layers },
      { label: "Tipos de Atores", href: "/configuracoes?tab=tipos-atores", icon: Tags },
      { label: "Atividades Produtivas", href: "/configuracoes?tab=atividades", icon: Sprout },
      { label: "Regiões", href: "/configuracoes?tab=regioes", icon: MapPinned },
    ],
  },
  {
    label: "Configurações",
    href: "/configuracoes",
    icon: Settings,
    roles: ["admin_mdr", "coordenador"],
  },
];

function NavGroup({ item, depth = 0 }: { item: NavItem; depth?: number }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [open, setOpen] = useState(() => {
    if (!item.children) return false;
    return item.children.some((c) => c.href && pathname.startsWith(c.href.split("?")[0]));
  });

  // Role check
  if (item.roles && user && !item.roles.includes(user.role)) return null;

  if (item.href) {
    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
    return (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
          depth > 0 ? "ml-6 text-xs" : "",
          isActive
            ? "bg-green-700 text-white"
            : "text-green-100 hover:bg-green-800 hover:text-white"
        )}
      >
        <item.icon className={cn("flex-shrink-0", depth > 0 ? "w-3.5 h-3.5" : "w-4 h-4")} />
        {item.label}
      </Link>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-green-200 hover:bg-green-800 hover:text-white transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <item.icon className="w-4 h-4 flex-shrink-0" />
          {item.label}
        </div>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>
      {open && (
        <div className="mt-1 space-y-0.5">
          {item.children?.map((child) => (
            <NavGroup key={child.href || child.label} item={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {/* Overlay (mobile) */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full w-64 bg-green-900 flex flex-col z-30 transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-green-800">
          <div className="w-9 h-9 bg-green-400 rounded-xl flex items-center justify-center flex-shrink-0">
            <Leaf className="w-5 h-5 text-green-900" />
          </div>
          <div>
            <div className="font-bold text-white text-sm leading-none">ROTAS</div>
            <div className="text-green-400 text-xs">Integração Nacional</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavGroup key={item.href || item.label} item={item} />
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-green-800">
          <p className="text-green-500 text-xs text-center">MDW © {new Date().getFullYear()}</p>
        </div>
      </aside>
    </>
  );
}
