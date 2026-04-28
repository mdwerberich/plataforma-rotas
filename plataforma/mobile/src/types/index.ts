// ─── Auth ───────────────────────────────────────────────────────────────────

export interface LoginResponse {
  access_token: string;
  user_id: number;
  nome: string;
  role: string;
}

export interface User {
  id: number;
  nome: string;
  email: string;
  role: string;
  cpf?: string;
  telefone?: string;
  ativo: boolean;
  created_at: string;
}

// ─── Rota ───────────────────────────────────────────────────────────────────

export interface Rota {
  id: number;
  nome: string;
  descricao?: string;
  regiao_id?: number;
  regiao?: Regiao;
  ativo: boolean;
  created_at: string;
  total_polos?: number;
  total_atores?: number;
}

// ─── Polo ───────────────────────────────────────────────────────────────────

export interface Polo {
  id: number;
  nome: string;
  codigo?: string;
  descricao?: string;
  id_rota?: number;
  rota?: { nome: string };
  id_sede_municipio?: number;
  municipio?: Municipio;
  latitude?: number;
  longitude?: number;
  ativo: boolean;
  created_at: string;
}

// ─── Regiao / Estado / Municipio ────────────────────────────────────────────

export interface Regiao {
  id: number;
  nome: string;
  sigla?: string;
}

export interface Estado {
  id: number;
  nome: string;
  sigla: string;
}

export interface Municipio {
  id: number;
  nome: string;
  cd_ibge?: string;
  estado_id?: number;
  estado?: Estado;
  populacao?: number;
  area_km2?: number;
  num_familias?: number;
  renda_media_pop?: number;
}

// ─── Ator (Produtor / Cooperativa / etc.) ───────────────────────────────────

export interface Ator {
  id: number;
  nome: string;
  razao_social?: string;
  tipo?: number;
  ator_tipos?: { id: number; nome: string };
  cpf_cnpj?: string;
  email?: string;
  telefone?: string;
  num_membros?: number;
  renda_media?: number;
  ativo: boolean;
  created_at: string;
}

// ─── Projeto ─────────────────────────────────────────────────────────────────

export interface Projeto {
  id: number;
  codigo?: string;
  nome: string;
  objetivo?: string;
  justificativa?: string;
  beneficiarios?: string;
  status: 'planejamento' | 'em_execucao' | 'concluido' | 'suspenso' | 'cancelado';
  id_rota?: number;
  id_polo?: number;
  id_eixo?: number;
  rota?: { nome: string };
  polo?: { nome: string };
  eixo?: { nome: string };
  vl_previsto?: number;
  vl_executado?: number;
  periodo_inicio?: string;
  periodo_fim?: string;
  created_at: string;
}

// ─── Atendimento ─────────────────────────────────────────────────────────────

export interface Atendimento {
  id: number;
  descricao: string;
  tipo?: 'duvida' | 'reclamacao' | 'sugestao' | 'solicitacao' | 'elogio';
  classificacao?: 'tecnico' | 'administrativo' | 'comercial' | 'juridico' | 'outro';
  status: 'aberto' | 'em_atendimento' | 'encerrado';
  id_solicitante?: number;
  ator?: Ator;
  id_polo?: number;
  polo?: Polo;
  id_projeto?: number;
  created_at: string;
  updated_at: string;
}

// ─── Publicacao ──────────────────────────────────────────────────────────────

export interface Publicacao {
  id: number;
  titulo: string;
  conteudo: string;
  tipo: string;
  autor?: string;
  imagem_url?: string;
  publicado: boolean;
  published_at?: string;
  created_at: string;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardData {
  // territorial
  total_rotas: number;
  total_polos: number;
  total_ufs: number;
  total_municipios: number;
  total_populacao: number;
  total_familias: number;
  renda_media_pop: number;
  // atores
  total_atores: number;
  total_membros: number;
  renda_media_atores: number;
  // produção
  total_volume_producao: number;
  total_valor_producao: number;
  total_itens_producao: number;
}

export interface PoloStats {
  total_municipios: number;
  total_populacao: number;
  total_familias: number;
  total_membros: number;
  total_volume: number;
  total_valor: number;
  total_itens: number;
}

export interface RotaStats {
  total_ufs: number;
  total_municipios: number;
  total_populacao: number;
  total_familias: number;
  total_atores: number;
  total_membros: number;
  total_volume: number;
  total_valor: number;
  total_itens: number;
}

export interface Producao {
  id: number;
  id_ator: number;
  id_produto?: number;
  produto?: { nome: string };
  volume?: number;
  unidade_volume?: string;
  valor?: number;
  periodo?: string;
  created_at: string;
}

// ─── IBGE Localidades ────────────────────────────────────────────────────────

export interface IbgeEstado {
  id: number;
  nome: string;
  sigla: string;
}

export interface IbgeMunicipio {
  id: number;
  nome: string;
  uf: string;
  estado?: IbgeEstado;
}

// ─── Paginação ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit?: number;
  pages: number;
}
