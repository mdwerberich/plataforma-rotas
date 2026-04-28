// ============================================================
// Auth
// ============================================================
export type UserRole =
  | "admin_mdr"
  | "coordenador"
  | "comite_gestor"
  | "produtor"
  | "publico";

export interface User {
  id: number;
  nome: string;
  email: string;
  role: UserRole;
  avatar?: string;
  polo_id?: number;
  rota_id?: number;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// ============================================================
// Rota
// ============================================================
export type ProjetoArea =
  | "agricola"
  | "pecuaria"
  | "turismo"
  | "artesanato"
  | "aquicultura"
  | "florestal"
  | "agroindustria"
  | "outro";

export type StatusRota = "ativa" | "em_implantacao" | "inativa";

export interface Rota {
  id: number;
  nome: string;
  descricao: string;
  projeto_area: ProjetoArea;
  status: StatusRota;
  data_criacao: string;
  polo_count: number;
  projeto_count: number;
  produtor_count: number;
  imagem?: string;
}

// ============================================================
// Polo
// ============================================================
export type StatusPolo = "ativo" | "em_implantacao" | "inativo";
export type PrioridadePolo = "alta" | "media" | "baixa";
export type RegiaoPolo =
  | "Norte"
  | "Nordeste"
  | "Centro-Oeste"
  | "Sudeste"
  | "Sul";

export interface Polo {
  id: number;
  nome: string;
  rota_id: number;
  rota_nome?: string;
  uf: string;
  regiao: RegiaoPolo;
  municipio_sede: string;
  municipios: string[];
  descricao: string;
  status: StatusPolo;
  prioridade: PrioridadePolo;
  score: number;
  lat?: number;
  lon?: number;
  fundacao?: string;
  projeto_count: number;
  ator_count: number;
  created_at: string;
}

// ============================================================
// Projeto
// ============================================================
export type StatusProjeto =
  | "proposta"
  | "aprovado"
  | "em_andamento"
  | "concluido"
  | "cancelado"
  | "suspenso";

export interface Projeto {
  id: number;
  codigo: string;
  nome: string;
  polo_id: number;
  polo_nome?: string;
  rota_id: number;
  rota_nome?: string;
  status: StatusProjeto;
  descricao: string;
  objetivo_geral: string;
  objetivo_especifico?: string;
  justificativa?: string;
  publico_alvo?: string;
  vl_previsto: number;
  vl_aprovado?: number;
  vl_executado: number;
  fonte_recurso?: string;
  data_inicio?: string;
  data_fim_previsto?: string;
  data_fim_real?: string;
  responsavel_tecnico?: string;
  entidade_executora?: string;
  // CANVAS fields
  canvas_parceiros?: string;
  canvas_atividades?: string;
  canvas_proposta_valor?: string;
  canvas_relacionamento?: string;
  canvas_segmentos?: string;
  canvas_recursos?: string;
  canvas_canais?: string;
  canvas_custos?: string;
  canvas_receitas?: string;
  created_at: string;
}

export interface Meta {
  id: number;
  projeto_id: number;
  descricao: string;
  indicador: string;
  valor_meta: number;
  valor_realizado: number;
  unidade: string;
  concluida: boolean;
}

export interface MonitoramentoEntry {
  id: number;
  projeto_id: number;
  data: string;
  descricao: string;
  autor: string;
  tipo: "visita" | "relatorio" | "reuniao" | "outro";
}

// ============================================================
// Ator
// ============================================================
export type TipoAtor =
  | "governo_federal"
  | "governo_estadual"
  | "governo_municipal"
  | "empresa_privada"
  | "ong"
  | "cooperativa"
  | "associacao"
  | "produtor_rural"
  | "academia"
  | "outro";

export interface Ator {
  id: number;
  nome: string;
  tipo: TipoAtor;
  instituicao?: string;
  funcao?: string;
  polo_id?: number;
  polo_nome?: string;
  rota_id?: number;
  email?: string;
  telefone?: string;
  cpf_cnpj?: string;
  uf?: string;
  municipio?: string;
  ativo: boolean;
  created_at: string;
}

// ============================================================
// Produto
// ============================================================
export interface Produto {
  id: number;
  nome: string;
  descricao: string;
  ator_id: number;
  ator_nome?: string;
  polo_id: number;
  polo_nome?: string;
  atividade_produtiva: string;
  preco_unitario: number;
  unidade: string;
  estoque_disponivel: number;
  certificacao?: string;
  imagem?: string;
  ativo: boolean;
  created_at: string;
}

// ============================================================
// Atendimento
// ============================================================
export type StatusAtendimento =
  | "aberto"
  | "em_andamento"
  | "aguardando_resposta"
  | "resolvido"
  | "encerrado";

export type TipoAtendimento =
  | "duvida"
  | "solicitacao"
  | "reclamacao"
  | "sugestao"
  | "outro";

export interface Atendimento {
  id: number;
  protocolo: string;
  titulo: string;
  descricao: string;
  tipo: TipoAtendimento;
  status: StatusAtendimento;
  solicitante_id: number;
  solicitante_nome?: string;
  responsavel_id?: number;
  responsavel_nome?: string;
  polo_id?: number;
  polo_nome?: string;
  created_at: string;
  updated_at: string;
  respostas?: AtendimentoResposta[];
}

export interface AtendimentoResposta {
  id: number;
  atendimento_id: number;
  autor_nome: string;
  mensagem: string;
  created_at: string;
}

// ============================================================
// Reuniao
// ============================================================
export type TipoReuniao =
  | "ordinaria"
  | "extraordinaria"
  | "tecnica"
  | "planejamento"
  | "outro";

export interface Reuniao {
  id: number;
  titulo: string;
  tipo: TipoReuniao;
  data: string;
  hora_inicio: string;
  hora_fim?: string;
  local?: string;
  link_virtual?: string;
  polo_id?: number;
  polo_nome?: string;
  rota_id?: number;
  projeto_id?: number;
  pauta?: string;
  ata?: string;
  participantes?: string[];
  created_at: string;
}

// ============================================================
// Publicacao
// ============================================================
export interface Publicacao {
  id: number;
  titulo: string;
  conteudo: string;
  autor_nome: string;
  rota_id?: number;
  polo_id?: number;
  publicada: boolean;
  destaque: boolean;
  created_at: string;
}

// ============================================================
// Documento
// ============================================================
export interface Documento {
  id: number;
  nome: string;
  tipo: string;
  tamanho: number;
  url: string;
  rota_id?: number;
  polo_id?: number;
  projeto_id?: number;
  created_at: string;
}

// ============================================================
// Stakeholder
// ============================================================
export interface Stakeholder {
  id: number;
  nome: string;
  instituicao: string;
  funcao: string;
  telefone?: string;
  email?: string;
  rota_id: number;
}

// ============================================================
// Stats / Dashboard
// ============================================================
export interface DashboardStats {
  total_rotas: number;
  total_polos: number;
  total_projetos: number;
  total_produtores: number;
  total_produtos: number;
  total_atendimentos_abertos: number;
  vl_total_previsto: number;
  vl_total_executado: number;
}

// ============================================================
// API Response wrappers
// ============================================================
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ApiError {
  detail: string;
}
