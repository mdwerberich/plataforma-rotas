import { supabase } from '../lib/supabase';
import {
  Rota, Polo, Ator, Projeto, Atendimento, Publicacao,
  DashboardData, PoloStats, RotaStats, PaginatedResponse,
} from '../types';

const PAGE_SIZE = 20;

// ─── Dashboard ───────────────────────────────────────────────────────────────

const DASHBOARD_ZERO: DashboardData = {
  total_rotas: 0, total_polos: 0, total_ufs: 0, total_municipios: 0,
  total_populacao: 0, total_familias: 0, renda_media_pop: 0,
  total_atores: 0, total_membros: 0, renda_media_atores: 0,
  total_volume_producao: 0, total_valor_producao: 0, total_itens_producao: 0,
};

export async function getDashboard(): Promise<DashboardData> {
  const { data, error } = await supabase.rpc('get_dashboard_stats');
  if (error) throw error;
  return { ...DASHBOARD_ZERO, ...(data as DashboardData) };
}

export async function getDadosTerritoriaisDashboard(): Promise<Partial<DashboardData>> {
  // Usa id_sede_municipio dos polos ativos (polo_municipio pode estar vazio)
  const { data: polosData } = await supabase
    .from('polos')
    .select('id_sede_municipio')
    .eq('ativo', true)
    .not('id_sede_municipio', 'is', null);

  if (!polosData?.length) return {};

  const uniqueMunIds = [...new Set(polosData.map((p: any) => p.id_sede_municipio))];

  const { data: muns } = await supabase
    .from('municipios')
    .select('id, populacao, num_familias, renda_media_pop, cd_ibge')
    .in('id', uniqueMunIds);

  if (!muns?.length) return {};

  const total_municipios = muns.length;
  const total_populacao = muns.reduce((s: number, m: any) => s + (m.populacao ?? 0), 0);
  const total_familias  = muns.reduce((s: number, m: any) => s + (m.num_familias ?? 0), 0);

  // UFs únicas: primeiros 2 dígitos do cd_ibge
  const total_ufs = new Set(
    (muns as any[]).filter((m) => m.cd_ibge).map((m) => String(m.cd_ibge).substring(0, 2))
  ).size;

  // Renda média ponderada pela população
  let rendaPond = 0, popComRenda = 0;
  for (const m of muns as any[]) {
    if (m.renda_media_pop && m.populacao) {
      rendaPond  += m.renda_media_pop * m.populacao;
      popComRenda += m.populacao;
    }
  }
  const renda_media_pop = popComRenda > 0 ? Math.round(rendaPond / popComRenda) : 0;

  return { total_municipios, total_populacao, total_familias, total_ufs, renda_media_pop };
}

export async function getPoloStats(id: number): Promise<PoloStats> {
  const { data, error } = await supabase.rpc('get_polo_stats', { polo_id: id });
  if (error) throw error;
  return data as PoloStats;
}

export async function getRotaStats(id: number): Promise<RotaStats> {
  const { data, error } = await supabase.rpc('get_rota_stats', { rota_id: id });
  if (error) throw error;
  return data as RotaStats;
}

// ─── Rotas ───────────────────────────────────────────────────────────────────

export async function getRotas(params?: { page?: number; search?: string }): Promise<PaginatedResponse<Rota>> {
  const page = params?.page ?? 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase.from('rotas_com_stats').select('*', { count: 'exact' }).eq('ativo', true).order('nome');
  if (params?.search) query = query.ilike('nome', `%${params.search}%`);
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  return { items: data ?? [], total: count ?? 0, page, pages: Math.ceil((count ?? 0) / PAGE_SIZE) };
}

export async function getRota(id: number): Promise<Rota> {
  const { data, error } = await supabase.from('rotas').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

// ─── Polos ───────────────────────────────────────────────────────────────────

export async function getPolos(params?: { page?: number; rota_id?: number; search?: string }): Promise<PaginatedResponse<Polo>> {
  const page = params?.page ?? 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase.from('polos').select('*, rotas(nome)', { count: 'exact' }).eq('ativo', true).order('nome');
  if (params?.rota_id) query = query.eq('id_rota', params.rota_id);
  if (params?.search) query = query.ilike('nome', `%${params.search}%`);
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  return { items: data ?? [], total: count ?? 0, page, pages: Math.ceil((count ?? 0) / PAGE_SIZE) };
}

export async function getPolo(id: number): Promise<Polo> {
  const { data, error } = await supabase.from('polos').select('*, rotas(nome), municipios(nome)').eq('id', id).single();
  if (error) throw error;
  return data;
}

// ─── Atores ──────────────────────────────────────────────────────────────────

export async function getAtores(params?: { page?: number; search?: string; polo_id?: number }): Promise<PaginatedResponse<Ator>> {
  const page = params?.page ?? 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase.from('atores').select('*, ator_tipos(nome)', { count: 'exact' }).eq('ativo', true).order('nome');
  if (params?.search) query = query.ilike('nome', `%${params.search}%`);
  if (params?.polo_id) {
    const { data: ids } = await supabase.from('ator_polo').select('id_ator').eq('id_polo', params.polo_id);
    query = query.in('id', (ids ?? []).map((r: any) => r.id_ator));
  }
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  return { items: data ?? [], total: count ?? 0, page, pages: Math.ceil((count ?? 0) / PAGE_SIZE) };
}

export async function getAtor(id: number): Promise<Ator> {
  const { data, error } = await supabase.from('atores').select('*, ator_tipos(nome)').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function criarAtor(data: Partial<Ator>): Promise<Ator> {
  const { data: res, error } = await supabase.from('atores').insert(data).select().single();
  if (error) throw error;
  return res;
}

export async function atualizarAtor(id: number, data: Partial<Ator>): Promise<Ator> {
  const { data: res, error } = await supabase.from('atores').update(data).eq('id', id).select().single();
  if (error) throw error;
  return res;
}

// ─── Projetos ─────────────────────────────────────────────────────────────────

export async function getProjetos(params?: { page?: number; search?: string; status?: string; rota_id?: number; polo_id?: number }): Promise<PaginatedResponse<Projeto>> {
  const page = params?.page ?? 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase.from('projetos').select('*, rotas(nome), polos(nome), eixos(nome)', { count: 'exact' }).order('sort_key');
  if (params?.search) query = query.ilike('nome', `%${params.search}%`);
  if (params?.status) query = query.eq('status', params.status);
  if (params?.rota_id) query = query.eq('id_rota', params.rota_id);
  if (params?.polo_id) query = query.eq('id_polo', params.polo_id);
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  return { items: data ?? [], total: count ?? 0, page, pages: Math.ceil((count ?? 0) / PAGE_SIZE) };
}

export async function getProjeto(id: number): Promise<Projeto> {
  const { data, error } = await supabase.from('projetos').select('*, rotas(nome), eixos(nome), polos(nome)').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function criarProjeto(data: Partial<Projeto>): Promise<Projeto> {
  const { data: res, error } = await supabase.from('projetos').insert(data).select().single();
  if (error) throw error;
  return res;
}

// ─── Atendimentos ─────────────────────────────────────────────────────────────

export async function getAtendimentos(params?: { page?: number; status?: string; search?: string }): Promise<PaginatedResponse<Atendimento>> {
  const page = params?.page ?? 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from('atendimentos')
    .select('*, polos(nome)', { count: 'exact' })
    .order('created_at', { ascending: false });
  if (params?.status) query = query.eq('status', params.status);
  if (params?.search) query = query.ilike('descricao', `%${params.search}%`);
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  return { items: data ?? [], total: count ?? 0, page, pages: Math.ceil((count ?? 0) / PAGE_SIZE) };
}

export async function getAtendimento(id: number): Promise<Atendimento> {
  const { data, error } = await supabase.from('atendimentos').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function criarAtendimento(data: Partial<Atendimento>): Promise<Atendimento> {
  const { data: res, error } = await supabase.from('atendimentos').insert(data).select().single();
  if (error) throw error;
  return res;
}

// ─── Publicações ──────────────────────────────────────────────────────────────

export async function getPublicacoes(params?: { page?: number; search?: string }): Promise<PaginatedResponse<Publicacao>> {
  const page = params?.page ?? 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase.from('publicacoes').select('*', { count: 'exact' }).order('published_at', { ascending: false });
  if (params?.search) query = query.ilike('titulo', `%${params.search}%`);
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;
  return { items: data ?? [], total: count ?? 0, page, pages: Math.ceil((count ?? 0) / PAGE_SIZE) };
}

export async function getPublicacao(id: number): Promise<Publicacao> {
  const { data, error } = await supabase.from('publicacoes').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}
