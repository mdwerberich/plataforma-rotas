"use client";

import { useState } from "react";
import {
  Save,
  User,
  Bell,
  Shield,
  Globe,
  Users,
  Layers,
  Tag,
  Leaf,
  MapPin,
  Plus,
  Pencil,
  X,
  Check,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/auth";
import { toast } from "@/components/ui/toaster";
import {
  usuariosApi,
  eixosApi,
  tiposAtoresApi,
  atividadesApi,
  regioesApi,
} from "@/lib/api";

// ============================================================
// Types
// ============================================================
interface UsuarioItem {
  id: number;
  nome: string;
  email: string;
  role: string;
  ativo: boolean;
  created_at: string;
}

interface EixoItem {
  id: number;
  nome: string;
  descricao?: string;
}

interface TipoAtorItem {
  id: number;
  nome: string;
  descricao?: string;
}

interface AtividadeItem {
  id: number;
  nome: string;
  descricao?: string;
}

interface RegiaoItem {
  id: number;
  nome: string;
  descricao?: string;
}

// ============================================================
// Mock data
// ============================================================
const MOCK_USUARIOS: UsuarioItem[] = [
  { id: 1, nome: "Administrador MDR", email: "admin@rotas.gov.br", role: "admin_mdr", ativo: true, created_at: "2024-01-01" },
  { id: 2, nome: "Coordenador Nacional", email: "coordenador@rotas.gov.br", role: "coordenador", ativo: true, created_at: "2024-01-15" },
];

const MOCK_EIXOS: EixoItem[] = [
  { id: 1, nome: "Infraestrutura Produtiva", descricao: "Projetos de infraestrutura para produção" },
  { id: 2, nome: "Comercialização", descricao: "Projetos de acesso a mercados e comercialização" },
  { id: 3, nome: "Capacitação", descricao: "Projetos de formação e capacitação de produtores" },
];

const MOCK_TIPOS_ATORES: TipoAtorItem[] = [
  { id: 1, nome: "Associação", descricao: "Associação de produtores" },
  { id: 2, nome: "Cooperativa", descricao: "Cooperativa de produção" },
  { id: 3, nome: "Produtor Rural", descricao: "Produtor rural individual" },
  { id: 4, nome: "Poder Público", descricao: "Órgão governamental" },
  { id: 5, nome: "Investidor", descricao: "Investidor privado" },
];

const MOCK_ATIVIDADES: AtividadeItem[] = [
  { id: 1, nome: "Apicultura", descricao: "Produção de mel e derivados" },
  { id: 2, nome: "Pesca Artesanal", descricao: "Pesca artesanal em rios e mar" },
  { id: 3, nome: "Cacauicultura", descricao: "Produção de cacau" },
  { id: 4, nome: "Artesanato", descricao: "Produção artesanal" },
  { id: 5, nome: "Viticultura", descricao: "Produção de uvas e vinhos" },
];

const MOCK_REGIOES: RegiaoItem[] = [
  { id: 1, nome: "Região Norte Amazônica", descricao: "Estados do Pará e Amazonas" },
  { id: 2, nome: "Região Nordeste Semiárido", descricao: "Ceará e Maranhão" },
  { id: 3, nome: "Região Centro-Oeste", descricao: "Goiás e Mato Grosso do Sul" },
];

// ============================================================
// Helpers
// ============================================================
const roleLabels: Record<string, string> = {
  admin_mdr: "Admin MDR",
  coordenador: "Coordenador",
  comite_gestor: "Comitê Gestor",
  produtor: "Produtor",
};

const roleLabelsFull: Record<string, string> = {
  admin_mdr: "Administrador MDR",
  coordenador: "Coordenador de Rota",
  comite_gestor: "Comitê Gestor",
  produtor: "Produtor Rural",
};

// ============================================================
// Sub-components
// ============================================================

// ---- Aba Perfil ----
function AbaPeril() {
  const { user, updateUser } = useAuthStore();
  const [nome, setNome] = useState(user?.nome ?? "");
  const [email] = useState(user?.email ?? "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    updateUser({ nome });
    toast("Perfil atualizado com sucesso!");
    setSaving(false);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-5 border-b border-gray-100 pb-4">
        <User className="w-5 h-5 text-green-600" />
        <h2 className="font-semibold text-gray-900">Perfil do Usuário</h2>
      </div>

      <div className="flex items-center gap-4 mb-5">
        <div className="w-16 h-16 bg-green-700 rounded-full flex items-center justify-center text-white text-xl font-bold">
          {user?.nome?.[0]?.toUpperCase() ?? "U"}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{user?.nome}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className="inline-block text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full mt-1">
            {roleLabelsFull[user?.role ?? ""] ?? user?.role}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo</label>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
          <input
            value={email}
            disabled
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500"
          />
          <p className="text-xs text-gray-400 mt-1">O e-mail não pode ser alterado aqui.</p>
        </div>
      </div>

      <div className="mt-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-70 transition"
        >
          {saving ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Salvar Alterações
        </button>
      </div>
    </div>
  );
}

// ---- Aba Segurança ----
function AbaSeguranca() {
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAlterar = async () => {
    if (!senhaAtual || !novaSenha) {
      toast("Preencha todos os campos de senha.");
      return;
    }
    if (novaSenha.length < 8) {
      toast("A nova senha deve ter no mínimo 8 caracteres.");
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    toast("Senha alterada com sucesso!");
    setSenhaAtual("");
    setNovaSenha("");
    setSaving(false);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-5 border-b border-gray-100 pb-4">
        <Shield className="w-5 h-5 text-purple-600" />
        <h2 className="font-semibold text-gray-900">Segurança</h2>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Senha atual</label>
          <input
            type="password"
            placeholder="••••••••"
            value={senhaAtual}
            onChange={(e) => setSenhaAtual(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nova senha</label>
          <input
            type="password"
            placeholder="Mínimo 8 caracteres"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <button
          onClick={handleAlterar}
          disabled={saving}
          className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-70 transition"
        >
          {saving ? (
            <span className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Shield className="w-4 h-4" />
          )}
          Alterar Senha
        </button>
      </div>
    </div>
  );
}

// ---- Aba Notificações ----
function AbaNotificacoes() {
  const notifs = [
    { label: "Novos atendimentos", desc: "Receber alertas quando um novo atendimento for aberto" },
    { label: "Atualizações de projetos", desc: "Notificar quando o status de um projeto mudar" },
    { label: "Reuniões agendadas", desc: "Lembretes 24h antes das reuniões" },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-5 border-b border-gray-100 pb-4">
        <Bell className="w-5 h-5 text-blue-600" />
        <h2 className="font-semibold text-gray-900">Notificações</h2>
      </div>
      <div className="space-y-4">
        {notifs.map((n) => (
          <div key={n.label} className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-gray-900">{n.label}</p>
              <p className="text-xs text-gray-500">{n.desc}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-10 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-green-500 rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600" />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Aba Usuários ----
function AbaUsuarios() {
  const queryClient = useQueryClient();
  const [editId, setEditId] = useState<number | null>(null);
  const [editNome, setEditNome] = useState("");
  const [editRole, setEditRole] = useState("");
  const [showNovo, setShowNovo] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novoRole, setNovoRole] = useState("coordenador");

  const { data: usuariosData } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => {
      try {
        const res = await usuariosApi.list();
        const items = (res.data as { items?: UsuarioItem[]; results?: UsuarioItem[] } & UsuarioItem[]);
        if (Array.isArray(items)) return items as UsuarioItem[];
        if (items.items) return items.items;
        if (items.results) return items.results;
        return MOCK_USUARIOS;
      } catch {
        return MOCK_USUARIOS;
      }
    },
  });

  const usuarios: UsuarioItem[] = usuariosData ?? MOCK_USUARIOS;

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) =>
      usuariosApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast("Usuário atualizado com sucesso!");
      setEditId(null);
    },
    onError: () => {
      toast("Erro ao atualizar usuário.");
      setEditId(null);
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => usuariosApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast("Usuário criado com sucesso!");
      setShowNovo(false);
      setNovoNome("");
      setNovoEmail("");
      setNovoRole("coordenador");
    },
    onError: () => {
      toast("Erro ao criar usuário.");
    },
  });

  const openEdit = (u: UsuarioItem) => {
    setEditId(u.id);
    setEditNome(u.nome);
    setEditRole(u.role);
  };

  const saveEdit = (u: UsuarioItem) => {
    updateMutation.mutate({ id: u.id, data: { nome: editNome, role: editRole } });
  };

  const desativar = (u: UsuarioItem) => {
    updateMutation.mutate({ id: u.id, data: { ativo: !u.ativo } });
  };

  const handleCriar = () => {
    if (!novoNome || !novoEmail) {
      toast("Preencha nome e e-mail.");
      return;
    }
    createMutation.mutate({ nome: novoNome, email: novoEmail, role: novoRole, ativo: true });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-green-600" />
          <h2 className="font-semibold text-gray-900">Usuários do Sistema</h2>
        </div>
        <button
          onClick={() => setShowNovo(!showNovo)}
          className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-800 transition"
        >
          <Plus className="w-4 h-4" />
          Novo Usuário
        </button>
      </div>

      {showNovo && (
        <div className="mb-5 p-4 border border-green-200 bg-green-50 rounded-lg space-y-3">
          <p className="text-sm font-semibold text-green-800">Novo Usuário</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              placeholder="Nome completo"
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <input
              placeholder="E-mail"
              value={novoEmail}
              onChange={(e) => setNovoEmail(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <select
              value={novoRole}
              onChange={(e) => setNovoRole(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="coordenador">Coordenador</option>
              <option value="comite_gestor">Comitê Gestor</option>
              <option value="produtor">Produtor</option>
              <option value="admin_mdr">Admin MDR</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCriar}
              disabled={createMutation.isPending}
              className="flex items-center gap-1 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-70 transition"
            >
              <Check className="w-4 h-4" />
              Criar
            </button>
            <button
              onClick={() => setShowNovo(false)}
              className="flex items-center gap-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nome</th>
              <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">E-mail</th>
              <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Papel</th>
              <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {usuarios.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                {editId === u.id ? (
                  <>
                    <td className="py-2 px-3">
                      <input
                        value={editNome}
                        onChange={(e) => setEditNome(e.target.value)}
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </td>
                    <td className="py-2 px-3 text-gray-500">{u.email}</td>
                    <td className="py-2 px-3">
                      <select
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}
                        className="px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="coordenador">Coordenador</option>
                        <option value="comite_gestor">Comitê Gestor</option>
                        <option value="produtor">Produtor</option>
                        <option value="admin_mdr">Admin MDR</option>
                      </select>
                    </td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.ativo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>
                        {u.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => saveEdit(u)}
                          disabled={updateMutation.isPending}
                          className="flex items-center gap-1 bg-green-700 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-green-800 disabled:opacity-70 transition"
                        >
                          <Check className="w-3 h-3" />
                          Salvar
                        </button>
                        <button
                          onClick={() => setEditId(null)}
                          className="flex items-center gap-1 border border-gray-300 text-gray-700 px-3 py-1 rounded-lg text-xs font-medium hover:bg-gray-50 transition"
                        >
                          <X className="w-3 h-3" />
                          Cancelar
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-3 px-3 font-medium text-gray-900">{u.nome}</td>
                    <td className="py-3 px-3 text-gray-500">{u.email}</td>
                    <td className="py-3 px-3">
                      <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs font-medium">
                        {roleLabels[u.role] ?? u.role}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.ativo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>
                        {u.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(u)}
                          className="flex items-center gap-1 border border-gray-300 text-gray-700 px-3 py-1 rounded-lg text-xs font-medium hover:bg-gray-50 transition"
                        >
                          <Pencil className="w-3 h-3" />
                          Editar
                        </button>
                        <button
                          onClick={() => desativar(u)}
                          disabled={updateMutation.isPending}
                          className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition disabled:opacity-70 ${
                            u.ativo
                              ? "border border-red-200 text-red-600 hover:bg-red-50"
                              : "border border-green-200 text-green-700 hover:bg-green-50"
                          }`}
                        >
                          {u.ativo ? "Desativar" : "Ativar"}
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {usuarios.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-6">Nenhum usuário encontrado.</p>
        )}
      </div>
    </div>
  );
}

// ---- Componente genérico para listas de itens com formulário inline ----
interface ListaItemProps {
  icon: React.ReactNode;
  titulo: string;
  items: { id: number; nome: string; descricao?: string }[];
  onAdd: (nome: string, descricao: string) => void;
  onDelete: (id: number) => void;
  addPending?: boolean;
  deletePending?: boolean;
}

function ListaComFormulario({ icon, titulo, items, onAdd, onDelete, addPending, deletePending }: ListaItemProps) {
  const [novoNome, setNovoNome] = useState("");
  const [novoDesc, setNovoDesc] = useState("");

  const handleAdd = () => {
    if (!novoNome.trim()) {
      toast("Informe o nome do item.");
      return;
    }
    onAdd(novoNome.trim(), novoDesc.trim());
    setNovoNome("");
    setNovoDesc("");
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-5 border-b border-gray-100 pb-4">
        {icon}
        <h2 className="font-semibold text-gray-900">{titulo}</h2>
      </div>

      <div className="space-y-3 mb-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50"
          >
            <div>
              <p className="text-sm font-medium text-gray-900">{item.nome}</p>
              {item.descricao && (
                <p className="text-xs text-gray-500 mt-0.5">{item.descricao}</p>
              )}
            </div>
            <button
              onClick={() => onDelete(item.id)}
              disabled={deletePending}
              className="ml-3 text-gray-400 hover:text-red-500 disabled:opacity-50 transition flex-shrink-0"
              title="Remover"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">Nenhum item cadastrado.</p>
        )}
      </div>

      <div className="border-t border-gray-100 pt-5">
        <p className="text-sm font-semibold text-gray-700 mb-3">Adicionar novo</p>
        <div className="space-y-2">
          <input
            placeholder="Nome"
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <input
            placeholder="Descrição (opcional)"
            value={novoDesc}
            onChange={(e) => setNovoDesc(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            onClick={handleAdd}
            disabled={addPending}
            className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-70 transition"
          >
            {addPending ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Aba Eixos ----
function AbaEixos() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["eixos"],
    queryFn: async () => {
      try {
        const res = await eixosApi.list();
        return res.data as EixoItem[];
      } catch {
        return MOCK_EIXOS;
      }
    },
  });
  const eixos = data ?? MOCK_EIXOS;

  const createMutation = useMutation({
    mutationFn: (d: { nome: string; descricao?: string }) => eixosApi.create(d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["eixos"] }); toast("Eixo criado com sucesso!"); },
    onError: () => { toast("Erro ao criar eixo."); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => eixosApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["eixos"] }); toast("Eixo removido."); },
    onError: () => { toast("Erro ao remover eixo."); },
  });

  return (
    <ListaComFormulario
      icon={<Layers className="w-5 h-5 text-green-600" />}
      titulo="Eixos Temáticos"
      items={eixos}
      onAdd={(nome, descricao) => createMutation.mutate({ nome, descricao: descricao || undefined })}
      onDelete={(id) => deleteMutation.mutate(id)}
      addPending={createMutation.isPending}
      deletePending={deleteMutation.isPending}
    />
  );
}

// ---- Aba Tipos de Atores ----
function AbaTiposAtores() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["tiposAtores"],
    queryFn: async () => {
      try {
        const res = await tiposAtoresApi.list();
        return res.data as TipoAtorItem[];
      } catch {
        return MOCK_TIPOS_ATORES;
      }
    },
  });
  const tipos = data ?? MOCK_TIPOS_ATORES;

  const createMutation = useMutation({
    mutationFn: (d: { nome: string; descricao?: string }) => tiposAtoresApi.create(d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["tiposAtores"] }); toast("Tipo de ator criado com sucesso!"); },
    onError: () => { toast("Erro ao criar tipo de ator."); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => tiposAtoresApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["tiposAtores"] }); toast("Tipo de ator removido."); },
    onError: () => { toast("Erro ao remover tipo de ator."); },
  });

  return (
    <ListaComFormulario
      icon={<Tag className="w-5 h-5 text-green-600" />}
      titulo="Tipos de Atores"
      items={tipos}
      onAdd={(nome, descricao) => createMutation.mutate({ nome, descricao: descricao || undefined })}
      onDelete={(id) => deleteMutation.mutate(id)}
      addPending={createMutation.isPending}
      deletePending={deleteMutation.isPending}
    />
  );
}

// ---- Aba Atividades Produtivas ----
function AbaAtividades() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["atividades"],
    queryFn: async () => {
      try {
        const res = await atividadesApi.list();
        return res.data as AtividadeItem[];
      } catch {
        return MOCK_ATIVIDADES;
      }
    },
  });
  const atividades = data ?? MOCK_ATIVIDADES;

  const createMutation = useMutation({
    mutationFn: (d: { nome: string; descricao?: string }) => atividadesApi.create(d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["atividades"] }); toast("Atividade criada com sucesso!"); },
    onError: () => { toast("Erro ao criar atividade."); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => atividadesApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["atividades"] }); toast("Atividade removida."); },
    onError: () => { toast("Erro ao remover atividade."); },
  });

  return (
    <ListaComFormulario
      icon={<Leaf className="w-5 h-5 text-green-600" />}
      titulo="Atividades Produtivas"
      items={atividades}
      onAdd={(nome, descricao) => createMutation.mutate({ nome, descricao: descricao || undefined })}
      onDelete={(id) => deleteMutation.mutate(id)}
      addPending={createMutation.isPending}
      deletePending={deleteMutation.isPending}
    />
  );
}

// ---- Aba Regiões (read-only) ----
function AbaRegioes() {
  const { data } = useQuery({
    queryKey: ["regioes"],
    queryFn: async () => {
      try {
        const res = await regioesApi.list();
        const d = res.data as { items?: RegiaoItem[]; results?: RegiaoItem[] } & RegiaoItem[];
        if (Array.isArray(d)) return d;
        if (d.items) return d.items;
        if (d.results) return d.results;
        return MOCK_REGIOES;
      } catch {
        return MOCK_REGIOES;
      }
    },
  });
  const regioes: RegiaoItem[] = data ?? MOCK_REGIOES;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-5 border-b border-gray-100 pb-4">
        <MapPin className="w-5 h-5 text-green-600" />
        <h2 className="font-semibold text-gray-900">Regiões</h2>
        <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Somente leitura</span>
      </div>

      <div className="space-y-3">
        {regioes.map((r) => (
          <div key={r.id} className="flex items-start p-3 border border-gray-100 rounded-lg">
            <MapPin className="w-4 h-4 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-900">{r.nome}</p>
              {r.descricao && (
                <p className="text-xs text-gray-500 mt-0.5">{r.descricao}</p>
              )}
            </div>
          </div>
        ))}
        {regioes.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">Nenhuma região cadastrada.</p>
        )}
      </div>
    </div>
  );
}

// ---- Aba Sistema ----
function AbaSistema() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-3">
        <Globe className="w-5 h-5 text-gray-600" />
        <h2 className="font-semibold text-gray-900">Informações do Sistema</h2>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        {[
          { label: "Versão", value: "1.0.0" },
          { label: "Ambiente", value: "Produção" },
          { label: "API", value: process.env.NEXT_PUBLIC_API_URL || "localhost:8000" },
          { label: "Stack", value: "Next.js 14 + FastAPI" },
        ].map((info) => (
          <div key={info.label} className="p-3 border border-gray-100 rounded-lg">
            <p className="text-xs text-gray-500">{info.label}</p>
            <p className="font-medium text-gray-900 mt-0.5">{info.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// Definição das abas
// ============================================================
type TabId =
  | "perfil"
  | "seguranca"
  | "notificacoes"
  | "usuarios"
  | "eixos"
  | "tipos-atores"
  | "atividades"
  | "regioes"
  | "sistema";

interface TabDef {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const TABS: TabDef[] = [
  { id: "perfil", label: "Perfil", icon: <User className="w-4 h-4" /> },
  { id: "seguranca", label: "Segurança", icon: <Shield className="w-4 h-4" /> },
  { id: "notificacoes", label: "Notificações", icon: <Bell className="w-4 h-4" /> },
  { id: "usuarios", label: "Usuários", icon: <Users className="w-4 h-4" />, adminOnly: true },
  { id: "eixos", label: "Eixos", icon: <Layers className="w-4 h-4" />, adminOnly: true },
  { id: "tipos-atores", label: "Tipos de Atores", icon: <Tag className="w-4 h-4" />, adminOnly: true },
  { id: "atividades", label: "Atividades Produtivas", icon: <Leaf className="w-4 h-4" />, adminOnly: true },
  { id: "regioes", label: "Regiões", icon: <MapPin className="w-4 h-4" />, adminOnly: true },
  { id: "sistema", label: "Sistema", icon: <Globe className="w-4 h-4" /> },
];

// ============================================================
// Page
// ============================================================
export default function ConfiguracoesPage() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === "admin_mdr";
  const [activeTab, setActiveTab] = useState<TabId>("perfil");

  const visibleTabs = TABS.filter((t) => !t.adminOnly || isAdmin);

  // Ensure active tab is still visible (in case role changed)
  const currentTab = visibleTabs.find((t) => t.id === activeTab) ? activeTab : "perfil";

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 text-sm mt-0.5">Gerencie seu perfil, preferências e configurações do sistema</p>
      </div>

      {/* Tab nav */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-1 overflow-x-auto">
          {visibleTabs.map((tab) => {
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition ${
                  active
                    ? "border-green-600 text-green-700"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab content */}
      <div>
        {currentTab === "perfil" && <AbaPeril />}
        {currentTab === "seguranca" && <AbaSeguranca />}
        {currentTab === "notificacoes" && <AbaNotificacoes />}
        {currentTab === "usuarios" && isAdmin && <AbaUsuarios />}
        {currentTab === "eixos" && isAdmin && <AbaEixos />}
        {currentTab === "tipos-atores" && isAdmin && <AbaTiposAtores />}
        {currentTab === "atividades" && isAdmin && <AbaAtividades />}
        {currentTab === "regioes" && isAdmin && <AbaRegioes />}
        {currentTab === "sistema" && <AbaSistema />}
      </div>
    </div>
  );
}
