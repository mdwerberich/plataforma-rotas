import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { getRotaStats } from '../../api/endpoints';
import { RotaStats } from '../../types';
import { COLORS, statusLabel, statusColor } from '../../utils/theme';
import { fNum, fBRL, fVol } from '../../utils/format';
import GlassCard from '../../components/GlassCard';

const { width } = Dimensions.get('window');

function limparTexto(texto: string): string {
  return texto
    .replace(/<[^>]+>/g, ' ')
    // entidades numéricas decimais e hexadecimais → caractere real
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    // entidades nomeadas — vogais com acento (minúsculas)
    .replace(/&aacute;/g, 'á').replace(/&acirc;/g, 'â').replace(/&agrave;/g, 'à')
    .replace(/&atilde;/g, 'ã').replace(/&auml;/g, 'ä')
    .replace(/&eacute;/g, 'é').replace(/&ecirc;/g, 'ê').replace(/&egrave;/g, 'è')
    .replace(/&euml;/g, 'ë')
    .replace(/&iacute;/g, 'í').replace(/&icirc;/g, 'î').replace(/&igrave;/g, 'ì')
    .replace(/&iuml;/g, 'ï')
    .replace(/&oacute;/g, 'ó').replace(/&ocirc;/g, 'ô').replace(/&ograve;/g, 'ò')
    .replace(/&otilde;/g, 'õ').replace(/&ouml;/g, 'ö')
    .replace(/&uacute;/g, 'ú').replace(/&ucirc;/g, 'û').replace(/&ugrave;/g, 'ù')
    .replace(/&uuml;/g, 'ü')
    .replace(/&ccedil;/g, 'ç')
    // vogais com acento (maiúsculas)
    .replace(/&Aacute;/g, 'Á').replace(/&Acirc;/g, 'Â').replace(/&Agrave;/g, 'À')
    .replace(/&Atilde;/g, 'Ã').replace(/&Auml;/g, 'Ä')
    .replace(/&Eacute;/g, 'É').replace(/&Ecirc;/g, 'Ê').replace(/&Egrave;/g, 'È')
    .replace(/&Iacute;/g, 'Í').replace(/&Icirc;/g, 'Î')
    .replace(/&Oacute;/g, 'Ó').replace(/&Ocirc;/g, 'Ô').replace(/&Otilde;/g, 'Õ')
    .replace(/&Uacute;/g, 'Ú').replace(/&Ucirc;/g, 'Û')
    .replace(/&Ccedil;/g, 'Ç')
    // pontuação e outros
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&rsquo;/g, "'").replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"').replace(/&ldquo;/g, '"')
    .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&hellip;/g, '…')
    // remove qualquer entidade restante desconhecida
    .replace(/&\w+;/g, '')
    .replace(/\s+/g, ' ').trim();
}

const TIPO_CORES: Record<number, string> = {
  1: COLORS.success,
  2: COLORS.info,
  3: '#7C3AED',
  4: COLORS.warning,
  6: COLORS.secondary,
};

export default function RotaDetalheScreen({ route, navigation }: any) {
  const { id } = route.params;
  const [rota, setRota] = useState<any>(null);
  const [polos, setPolos] = useState<any[]>([]);
  const [atorTipos, setAtorTipos] = useState<{ id: number; nome: string; total: number; cor: string }[]>([]);
  const [publicacoes, setPublicacoes] = useState<any[]>([]);
  const [projetos, setProjetos] = useState<any[]>([]);
  const [totalProjetos, setTotalProjetos] = useState(0);
  const [totalAtores, setTotalAtores] = useState(0);
  const [stats, setStats] = useState<RotaStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [rotaRes, polosRes, pubRes, projRes, rotaStats] = await Promise.all([
        supabase.from('rotas').select('*').eq('id', id).single(),
        supabase.from('polos').select('id, nome, codigo, id_regiao, id_sede_municipio, regioes(nome)').eq('id_rota', id).eq('ativo', true).order('nome'),
        supabase.from('publicacoes').select('id, titulo, tipo, published_at').order('published_at', { ascending: false }).limit(3),
        supabase.from('projetos').select('id, nome, status', { count: 'exact' }).eq('id_rota', id).order('sort_key').limit(3),
        getRotaStats(id).catch(() => null),
      ]);

      setRota(rotaRes.data);
      setPublicacoes(pubRes.data ?? []);
      setProjetos(projRes.data ?? []);
      setTotalProjetos(projRes.count ?? 0);

      const polosList = polosRes.data ?? [];
      setPolos(polosList);

      let finalStats: RotaStats | null = rotaStats;

      if (polosList.length > 0) {
        const poloIds = polosList.map((p: any) => p.id);
        const sedeIds = polosList.map((p: any) => p.id_sede_municipio).filter(Boolean);

        const [atoresRes, munsRes] = await Promise.all([
          supabase
            .from('ator_polo')
            .select('atores(tipo, ator_tipos(id, nome))')
            .in('id_polo', poloIds),
          sedeIds.length > 0
            ? supabase
                .from('municipios')
                .select('id, cd_ibge, populacao, num_familias')
                .in('id', sedeIds)
            : Promise.resolve({ data: null }),
        ]);

        const contagem: Record<string, { id: number; nome: string; total: number }> = {};
        let total = 0;
        for (const row of atoresRes.data ?? []) {
          const ator = (row as any).atores;
          if (!ator) continue;
          const tipoId = ator.ator_tipos?.id ?? 0;
          const tipoNome = ator.ator_tipos?.nome ?? 'Sem tipo';
          if (!contagem[tipoId]) contagem[tipoId] = { id: tipoId, nome: tipoNome, total: 0 };
          contagem[tipoId].total++;
          total++;
        }
        setTotalAtores(total);
        setAtorTipos(
          Object.values(contagem)
            .sort((a, b) => b.total - a.total)
            .map((t) => ({ ...t, cor: TIPO_CORES[t.id] ?? COLORS.textSecondary }))
        );

        if (munsRes.data?.length) {
          const muns = munsRes.data as any[];
          const totalPop = muns.reduce((s, m) => s + (m.populacao    ?? 0), 0);
          const totalFam = muns.reduce((s, m) => s + (m.num_familias ?? 0), 0);
          const uniqueUFs = new Set(
            muns.filter((m) => m.cd_ibge).map((m) => String(m.cd_ibge).substring(0, 2))
          ).size;

          finalStats = {
            total_ufs:        uniqueUFs  || finalStats?.total_ufs        || 0,
            total_municipios: muns.length || finalStats?.total_municipios || 0,
            total_populacao:  totalPop   || finalStats?.total_populacao  || 0,
            total_familias:   totalFam   || finalStats?.total_familias   || 0,
            total_atores:     finalStats?.total_atores  ?? total,
            total_membros:    finalStats?.total_membros ?? 0,
            total_volume:     finalStats?.total_volume  ?? 0,
            total_valor:      finalStats?.total_valor   ?? 0,
            total_itens:      finalStats?.total_itens   ?? 0,
          };
        }
      }

      if (finalStats) setStats(finalStats);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  if (!rota) {
    return <View style={styles.center}><Text style={styles.emptyText}>Rota não encontrada.</Text></View>;
  }

  const maxAtores = atorTipos[0]?.total ?? 1;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* ── HERO ── */}
      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Ionicons name="map" size={14} color="#fff" />
          <Text style={styles.heroBadgeText}>ROTA</Text>
        </View>
        <Text style={styles.heroTitle}>{rota.nome}</Text>
        <View style={[styles.statusBadge, { backgroundColor: rota.ativo ? 'rgba(255,255,255,0.25)' : 'rgba(220,38,38,0.4)' }]}>
          <View style={[styles.statusDot, { backgroundColor: rota.ativo ? '#4ade80' : '#f87171' }]} />
          <Text style={styles.statusText}>{rota.ativo ? 'Ativa' : 'Inativa'}</Text>
        </View>
      </View>

      {/* ── KPIs ── */}
      <View style={styles.kpiRow}>
        <GlassCard style={styles.kpiCard}>
          <Ionicons name="location" size={20} color={COLORS.primary} />
          <Text style={styles.kpiValue}>{polos.length}</Text>
          <Text style={styles.kpiLabel}>Polos</Text>
        </GlassCard>
        <GlassCard style={styles.kpiCard}>
          <Ionicons name="people" size={20} color="#7C3AED" />
          <Text style={[styles.kpiValue, { color: '#7C3AED' }]}>{totalAtores}</Text>
          <Text style={styles.kpiLabel}>Atores</Text>
        </GlassCard>
        <GlassCard style={styles.kpiCard}>
          <Ionicons name="folder" size={20} color={COLORS.warning} />
          <Text style={[styles.kpiValue, { color: COLORS.warning }]}>{totalProjetos}</Text>
          <Text style={styles.kpiLabel}>Projetos</Text>
        </GlassCard>
        <GlassCard style={styles.kpiCard}>
          <Ionicons name="newspaper" size={20} color={COLORS.info} />
          <Text style={[styles.kpiValue, { color: COLORS.info }]}>{publicacoes.length}</Text>
          <Text style={styles.kpiLabel}>Notícias</Text>
        </GlassCard>
      </View>

      {/* ── INDICADORES DA ROTA ── */}
      {stats && (
        <>
          <GlassCard>
            <Text style={styles.cardTitle}>Alcance Territorial</Text>
            <View style={styles.indicadorGrid}>
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{stats.total_ufs}</Text>
                <Text style={styles.indicadorLabel}>UFs</Text>
              </View>
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{stats.total_municipios}</Text>
                <Text style={styles.indicadorLabel}>Municípios</Text>
              </View>
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{fNum(stats.total_populacao)}</Text>
                <Text style={styles.indicadorLabel}>Habitantes</Text>
              </View>
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{fNum(stats.total_familias)}</Text>
                <Text style={styles.indicadorLabel}>Famílias</Text>
              </View>
            </View>
          </GlassCard>
          <GlassCard>
            <Text style={styles.cardTitle}>Atores e Produção</Text>
            <View style={styles.indicadorGrid}>
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{stats.total_atores}</Text>
                <Text style={styles.indicadorLabel}>Atores</Text>
              </View>
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{fNum(stats.total_membros)}</Text>
                <Text style={styles.indicadorLabel}>Cooperados</Text>
              </View>
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{fVol(stats.total_volume)}</Text>
                <Text style={styles.indicadorLabel}>Volume</Text>
              </View>
              <View style={styles.indicadorItem}>
                <Text style={[styles.indicadorVal, { fontSize: 14 }]}>{fBRL(stats.total_valor)}</Text>
                <Text style={styles.indicadorLabel}>Valor Prod.</Text>
              </View>
            </View>
          </GlassCard>
        </>
      )}

      {/* ── DESCRIÇÃO ── */}
      {rota.descricao ? (
        <GlassCard>
          <Text style={styles.cardTitle}>Sobre a Rota</Text>
          <Text style={styles.cardText} numberOfLines={6}>{limparTexto(rota.descricao)}</Text>
        </GlassCard>
      ) : null}

      {/* ── ATORES POR TIPO ── */}
      {atorTipos.length > 0 && (
        <GlassCard>
          <Text style={styles.cardTitle}>Composição dos Atores</Text>
          {atorTipos.map((t) => (
            <View key={t.id} style={styles.barRow}>
              <Text style={styles.barLabel} numberOfLines={1}>
                {t.nome.replace(/^\d+\.\s*/, '')}
              </Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${(t.total / maxAtores) * 100}%`, backgroundColor: t.cor }]} />
              </View>
              <Text style={[styles.barCount, { color: t.cor }]}>{t.total}</Text>
            </View>
          ))}
        </GlassCard>
      )}

      {/* ── POLOS ── */}
      {polos.length > 0 && (
        <GlassCard>
          <Text style={styles.cardTitle}>Polos ({polos.length})</Text>
          {polos.map((polo: any, idx: number) => (
            <TouchableOpacity
              key={polo.id}
              style={[styles.poloRow, idx === polos.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => navigation.navigate('PoloDetalhe', { id: polo.id })}
              activeOpacity={0.7}
            >
              <View style={styles.poloBullet}>
                <Text style={styles.poloBulletText}>{polo.codigo ?? String(idx + 1).padStart(2, '0')}</Text>
              </View>
              <View style={styles.poloInfo}>
                <Text style={styles.poloNome}>{polo.nome}</Text>
                {polo.regioes?.nome && (
                  <Text style={styles.poloRegiao}>{polo.regioes.nome}</Text>
                )}
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))}
        </GlassCard>
      )}

      {/* ── PROJETOS ── */}
      <GlassCard>
        <View style={styles.previewHeader}>
          <Text style={styles.cardTitle}>Projetos</Text>
          {totalProjetos > 0 && (
            <TouchableOpacity
              onPress={() => navigation.push('ProjetosList', { rota_id: id, rota_nome: rota.nome })}
              activeOpacity={0.7}
            >
              <Text style={styles.verTodosLink}>Ver todos ({totalProjetos})</Text>
            </TouchableOpacity>
          )}
        </View>
        {projetos.length === 0 ? (
          <Text style={styles.previewEmpty}>Nenhum projeto nesta rota</Text>
        ) : (
          projetos.map((proj: any, idx: number) => (
            <TouchableOpacity
              key={proj.id}
              style={[styles.previewRow, idx === projetos.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => navigation.push('ProjetoDetalhe', { id: proj.id, nome: proj.nome })}
              activeOpacity={0.7}
            >
              <View style={styles.previewRowLeft}>
                <Ionicons name="folder-outline" size={16} color={COLORS.primary} />
                <Text style={styles.previewRowTitle} numberOfLines={2}>{proj.nome}</Text>
              </View>
              <View style={[styles.statusPill, { backgroundColor: statusColor(proj.status) + '20' }]}>
                <Text style={[styles.statusPillText, { color: statusColor(proj.status) }]}>
                  {statusLabel(proj.status)}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </GlassCard>

      {/* ── ÚLTIMAS NOTÍCIAS ── */}
      <GlassCard>
        <View style={styles.previewHeader}>
          <Text style={styles.cardTitle}>Notícias</Text>
          <TouchableOpacity onPress={() => navigation.push('NoticiasList', {})} activeOpacity={0.7}>
            <Text style={styles.verTodosLink}>Ver todas</Text>
          </TouchableOpacity>
        </View>
        {publicacoes.length === 0 ? (
          <Text style={styles.previewEmpty}>Nenhuma notícia disponível</Text>
        ) : (
          publicacoes.map((pub: any, idx: number) => (
            <TouchableOpacity
              key={pub.id}
              style={[styles.previewRow, idx === publicacoes.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => navigation.push('PublicacaoDetalhe', { id: pub.id, titulo: pub.titulo })}
              activeOpacity={0.7}
            >
              <View style={styles.previewRowLeft}>
                <Ionicons name="newspaper-outline" size={16} color={COLORS.info} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.previewRowTitle} numberOfLines={2}>{pub.titulo}</Text>
                  {pub.published_at && (
                    <Text style={styles.previewRowSub}>
                      {new Date(pub.published_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </Text>
                  )}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))
        )}
      </GlassCard>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: 12, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: COLORS.textSecondary, fontSize: 15 },

  // Hero
  hero: {
    backgroundColor: COLORS.primary,
    padding: 24,
    paddingTop: 28,
    gap: 10,
  },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20,
  },
  heroBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff', letterSpacing: 1 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', lineHeight: 30 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  // KPIs
  kpiRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  kpiCard: {
    flex: 1, padding: 14, alignItems: 'center', gap: 4, marginHorizontal: 0,
  },
  kpiValue: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  kpiLabel: { fontSize: 11, color: COLORS.textSecondary },

  cardTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.5, marginBottom: 12, textTransform: 'uppercase' },
  cardText: { fontSize: 14, color: COLORS.text, lineHeight: 22 },

  // Barras de atores
  barRow: { marginBottom: 10 },
  barLabel: { fontSize: 12, color: COLORS.text, marginBottom: 4 },
  barTrack: { height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barCount: { fontSize: 12, fontWeight: '700', marginTop: 2, textAlign: 'right' },

  // Polos
  poloRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  poloBullet: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  poloBulletText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  poloInfo: { flex: 1 },
  poloNome: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  poloRegiao: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },

  // Indicadores
  indicadorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  indicadorItem: { flex: 1, minWidth: '40%', alignItems: 'center', paddingVertical: 10,
    backgroundColor: COLORS.background, borderRadius: 10 },
  indicadorVal: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  indicadorLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },

  // Preview rows (projetos / notícias)
  previewHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12,
  },
  verTodosLink: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  previewEmpty: { fontSize: 13, color: COLORS.textSecondary, fontStyle: 'italic' },
  previewRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 8,
  },
  previewRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  previewRowTitle: { fontSize: 14, fontWeight: '500', color: COLORS.text, flex: 1 },
  previewRowSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  statusPillText: { fontSize: 11, fontWeight: '700' },
});
