import { IbgeEstado, IbgeMunicipio } from '../types';

const BASE = 'https://servicodados.ibge.gov.br/api/v1/localidades';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`IBGE API error: ${res.status}`);
  return res.json();
}

export async function getEstados(): Promise<IbgeEstado[]> {
  const data = await get<any[]>('/estados?orderBy=nome');
  return data.map((e) => ({ id: e.id, nome: e.nome, sigla: e.sigla }));
}

export async function getMunicipiosByUF(uf: string): Promise<IbgeMunicipio[]> {
  const data = await get<any[]>(`/estados/${uf}/municipios?orderBy=nome`);
  return data.map((m) => ({
    id: m.id,
    nome: m.nome,
    uf: uf.toUpperCase(),
    estado: {
      id: m.microrregiao.mesorregiao.UF.id,
      nome: m.microrregiao.mesorregiao.UF.nome,
      sigla: uf.toUpperCase(),
    },
  }));
}

export async function getMunicipio(codigoIbge: number | string): Promise<IbgeMunicipio> {
  const m = await get<any>(`/municipios/${codigoIbge}`);
  return {
    id: m.id,
    nome: m.nome,
    uf: m.microrregiao.mesorregiao.UF.sigla,
    estado: {
      id: m.microrregiao.mesorregiao.UF.id,
      nome: m.microrregiao.mesorregiao.UF.nome,
      sigla: m.microrregiao.mesorregiao.UF.sigla,
    },
  };
}
