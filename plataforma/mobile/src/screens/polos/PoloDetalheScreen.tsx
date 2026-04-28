import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { getPoloStats } from '../../api/endpoints';
import { statusLabel, statusColor } from '../../utils/theme';
import { PoloStats } from '../../types';
import { COLORS, RADIUS, SHADOWS } from '../../utils/theme';
import { fNum, fBRL, fVol } from '../../utils/format';
import GlassCard from '../../components/GlassCard';

import GEOJSON from '../../assets/municipios_polos.json';

const TIPO_CORES: Record<number, string> = {
  1: COLORS.success,
  2: COLORS.info,
  3: '#7C3AED',
  4: COLORS.warning,
  6: COLORS.secondary,
};

const UF_SIGLA: Record<string, string> = {
  '11':'RO','12':'AC','13':'AM','14':'RR','15':'PA','16':'AP','17':'TO',
  '21':'MA','22':'PI','23':'CE','24':'RN','25':'PB','26':'PE','27':'AL','28':'SE','29':'BA',
  '31':'MG','32':'ES','33':'RJ','35':'SP',
  '41':'PR','42':'SC','43':'RS',
  '50':'MS','51':'MT','52':'GO','53':'DF',
};

const IBGE_TO_ROTA: Record<string, number> = {
  '1503309': 1, '1502400': 1, '1501808': 1,
  '2504009': 2, '2931350': 2, '2932903': 2, '1302603': 2, '2611606': 2,
  '1500602': 3, '2913606': 3,
  '2914604': 4, '2924652': 4, '2918407': 4, '2920403': 4, '2313302': 4,
  '2103208': 4, '3168606': 4, '2509701': 4, '2611101': 4, '2605707': 4,
  '2203453': 4, '4301602': 4, '2201739': 4, '2408003': 4,
  '5300108': 5, '2507507': 5,
  '2304202': 6, '2706307': 6, '5211800': 6, '5208707': 6,
  '5220108': 7, '5003702': 7, '4321808': 7, '4308508': 7,
  '2311405': 7, '2402006': 7,
  '3143302': 12, '2405108': 12, '4318309': 12, '4303608': 12,
  '2208007': 12, '2304103': 12, '1505536': 12, '3201209': 12,
};

const ROTA_CORES: Record<number, string> = {
  1: '#16a34a', 2: '#0891b2', 3: '#92400e', 4: '#dc2626',
  5: '#059669', 6: '#ea580c', 7: '#2563eb', 8: '#0e7490',
  9: '#7c3aed', 12: '#ca8a04', 30: '#db2777',
};

function buildMapHtml(feature: any, cor: string): string {
  const geojsonStr = JSON.stringify(feature);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
html,body,#map { width:100%; height:100%; background:#1a1a2e; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var map = L.map('map', {
  zoomControl: false,
  attributionControl: false,
  dragging: false,
  touchZoom: false,
  doubleClickZoom: false,
  scrollWheelZoom: false,
  boxZoom: false,
  keyboard: false,
});

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 18,
}).addTo(map);

var feat = ${geojsonStr};
var layer = L.geoJSON(feat, {
  style: {
    color: '${cor}',
    weight: 2,
    fillColor: '${cor}',
    fillOpacity: 0.35,
  }
}).addTo(map);

if (layer.getBounds().isValid()) {
  map.fitBounds(layer.getBounds(), { padding: [24, 24] });
}
</script>
</body>
</html>`;
}

export default function PoloDetalheScreen({ route, navigation }: any) {
  const { id } = route.params;

  const [polo, setPolo] = useState<any>(null);
  const [atores, setAtores] = useState<any[]>([]);
  const [municipios, setMunicipios] = useState<any[]>([]);
  const [projetos, setProjetos] = useState<any[]>([]);
  const [noticias, setNoticias] = useState<any[]>([]);
  const [mapFeature, setMapFeature] = useState<any>(null);
  const [mapCor, setMapCor] = useState<string>(COLORS.primary);
  const [stats, setStats] = useState<PoloStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [poloRes, atorPoloRes, junctionRes, poloStats, projetosRes, noticiasRes] = await Promise.all([
        supabase
          .from('polos')
          .select('*, rotas(nome, id)')
          .eq('id', id)
          .single(),
        supabase
          .from('ator_polo')
          .select('atores(id, nome, razao_social, tipo, ator_tipos(id, nome), email, telefone, cpf_cnpj, ativo)')
          .eq('id_polo', id),
        supabase
          .from('polo_municipio')
          .select('municipios(id, nome, cd_ibge, populacao, num_familias, renda_media_pop)')
          .eq('id_polo', id),
        getPoloStats(id).catch(() => null),
        supabase
          .from('projetos')
          .select('id, nome, status')
          .eq('id_polo', id)
          .order('sort_key')
          .limit(3),
        supabase
          .from('publicacoes')
          .select('id, titulo, tipo, published_at, created_at')
          .order('published_at', { ascending: false })
          .limit(3),
      ]);

      const poloData = poloRes.data;
      setPolo(poloData);
      setProjetos(projetosRes.data ?? []);
      setNoticias(noticiasRes.data ?? []);

      setAtores(
        (atorPoloRes.data ?? [])
          .map((r: any) => r.atores)
          .filter(Boolean)
          .sort((a: any, b: any) => a.nome.localeCompare(b.nome))
      );

      const fromJunction = (junctionRes.data ?? []).map((r: any) => r.municipios).filter(Boolean);
      const allMunicipios: any[] = [...fromJunction];

      // Busca a sede separado se não vier da junction
      let sedeMun: any = allMunicipios.find((m) => m.id === poloData?.id_sede_municipio);
      if (poloData?.id_sede_municipio && !sedeMun) {
        const { data: munData } = await supabase
          .from('municipios')
          .select('id, nome, cd_ibge, populacao, num_familias, renda_media_pop')
          .eq('id', poloData.id_sede_municipio)
          .single();
        if (munData) {
          allMunicipios.unshift(munData);
          sedeMun = munData;
        }
      }
      setMunicipios(allMunicipios);

      const totalPopulacao = allMunicipios.reduce((s: number, m: any) => s + (m.populacao    ?? 0), 0);
      const totalFamilias  = allMunicipios.reduce((s: number, m: any) => s + (m.num_familias ?? 0), 0);
      const totalMunicipios = allMunicipios.length;

      const statsBase: PoloStats = {
        total_municipios: totalMunicipios,
        total_populacao:  totalPopulacao,
        total_familias:   totalFamilias,
        total_membros: 0,
        total_volume:  0,
        total_valor:   0,
        total_itens:   0,
      };
      if (poloStats) {
        setStats({
          ...poloStats,
          total_municipios: totalMunicipios  || poloStats.total_municipios,
          total_populacao:  totalPopulacao   || poloStats.total_populacao,
          total_familias:   totalFamilias    || poloStats.total_familias,
        });
      } else {
        setStats(statsBase);
      }

      // Localiza o feature GeoJSON da sede
      const cdIbge = sedeMun?.cd_ibge ?? null;
      if (cdIbge) {
        const feat = (GEOJSON as any).features.find(
          (f: any) => String(f.properties.cd_ibge) === String(cdIbge)
        );
        if (feat) {
          const idRota = IBGE_TO_ROTA[String(cdIbge)];
          setMapCor(idRota ? (ROTA_CORES[idRota] ?? COLORS.primary) : COLORS.primary);
          setMapFeature(feat);
        }
      }

      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!polo) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Polo não encontrado.</Text>
      </View>
    );
  }

  const porTipo: Record<string, { nome: string; cor: string; atores: any[] }> = {};
  for (const ator of atores) {
    const tipoId = ator.ator_tipos?.id ?? 0;
    const tipoNome = ator.ator_tipos?.nome ?? 'Sem tipo';
    if (!porTipo[tipoId]) {
      porTipo[tipoId] = { nome: tipoNome, cor: TIPO_CORES[tipoId] ?? COLORS.textSecondary, atores: [] };
    }
    porTipo[tipoId].atores.push(ator);
  }
  const grupos = Object.values(porTipo).sort((a, b) => b.atores.length - a.atores.length);

  const sedeMunNome = municipios[0]?.nome ?? null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* ── HERO ── */}
      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Ionicons name="location" size={14} color="#fff" />
          <Text style={styles.heroBadgeText}>POLO</Text>
        </View>
        <Text style={styles.heroTitle}>{polo.nome}</Text>
        {polo.codigo && (
          <Text style={styles.heroCodigo}>Cód. {polo.codigo}</Text>
        )}
        <View style={[styles.statusBadge, { backgroundColor: polo.ativo ? 'rgba(255,255,255,0.2)' : 'rgba(220,38,38,0.35)' }]}>
          <View style={[styles.statusDot, { backgroundColor: polo.ativo ? '#4ade80' : '#f87171' }]} />
          <Text style={styles.statusText}>{polo.ativo ? 'Ativo' : 'Inativo'}</Text>
        </View>
      </View>

      {/* ── BANNER MAPA ── */}
      {mapFeature ? (
        <View style={styles.mapBanner}>
          <WebView
            source={{ html: buildMapHtml(mapFeature, mapCor) }}
            style={styles.mapWebView}
            originWhitelist={['*']}
            javaScriptEnabled
            scrollEnabled={false}
            pointerEvents="none"
            mixedContentMode="always"
          />
          {sedeMunNome ? (
            <View style={styles.mapLabel}>
              <Ionicons name="location" size={12} color="#fff" />
              <Text style={styles.mapLabelText}>
                {sedeMunNome}
                {mapFeature?.properties?.uf
                  ? ` - ${UF_SIGLA[String(mapFeature.properties.uf)] ?? mapFeature.properties.uf}`
                  : ''}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* ── KPIs ── */}
      <View style={styles.kpiRow}>
        <GlassCard style={styles.kpiCard}>
          <Ionicons name="people" size={20} color={COLORS.primary} />
          <Text style={styles.kpiValue}>{atores.length}</Text>
          <Text style={styles.kpiLabel}>Atores</Text>
        </GlassCard>
        <GlassCard style={styles.kpiCard}>
          <Ionicons name="map" size={20} color="#7C3AED" />
          <Text style={[styles.kpiValue, { color: '#7C3AED' }]}>{grupos.length}</Text>
          <Text style={styles.kpiLabel}>Tipos</Text>
        </GlassCard>
      </View>

      {/* ── INDICADORES DO POLO ── */}
      {stats && (
        <>
          <GlassCard>
            <Text style={styles.cardTitle}>Alcance Territorial</Text>
            <View style={styles.indicadorGrid}>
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
              <View style={styles.indicadorItem}>
                <Text style={styles.indicadorVal}>{fNum(stats.total_membros)}</Text>
                <Text style={styles.indicadorLabel}>Cooperados</Text>
              </View>
            </View>
          </GlassCard>
          {(stats.total_volume > 0 || stats.total_valor > 0) && (
            <GlassCard>
              <Text style={styles.cardTitle}>Produção</Text>
              <View style={styles.indicadorGrid}>
                <View style={styles.indicadorItem}>
                  <Text style={styles.indicadorVal}>{fVol(stats.total_volume)}</Text>
                  <Text style={styles.indicadorLabel}>Volume</Text>
                </View>
                <View style={styles.indicadorItem}>
                  <Text style={[styles.indicadorVal, { fontSize: 14 }]}>{fBRL(stats.total_valor)}</Text>
                  <Text style={styles.indicadorLabel}>Valor</Text>
                </View>
                <View style={styles.indicadorItem}>
                  <Text style={styles.indicadorVal}>{stats.total_itens}</Text>
                  <Text style={styles.indicadorLabel}>Itens Prod.</Text>
                </View>
              </View>
            </GlassCard>
          )}
        </>
      )}

      {/* ── ROTA / MUNICÍPIOS / FUNDAÇÃO / SCORE ── */}
      <GlassCard>
        <Text style={styles.cardTitle}>Informações</Text>
        {polo.rotas?.nome && (
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => navigation.navigate('RotaDetalhe', { id: polo.rotas.id, nome: polo.rotas.nome })}
            activeOpacity={0.7}
          >
            <Ionicons name="map-outline" size={18} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Rota</Text>
              <Text style={styles.infoValue}>{polo.rotas.nome}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
        {polo.dt_fundacao && (
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Data de Fundação</Text>
              <Text style={styles.infoValue}>
                {new Date(polo.dt_fundacao).toLocaleDateString('pt-BR', {
                  day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC',
                })}
              </Text>
            </View>
          </View>
        )}
        {polo.score != null && (
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Ionicons name="ribbon-outline" size={18} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Maturidade</Text>
              <View style={styles.starsRow}>
                {[1, 2, 3].map((i) => (
                  <Ionicons
                    key={i}
                    name={i <= polo.score ? 'star' : 'star-outline'}
                    size={20}
                    color={i <= polo.score ? '#f59e0b' : COLORS.border}
                  />
                ))}
                <Text style={styles.scoreLabel}>
                  {polo.score === 0 ? 'Inicial' : polo.score === 1 ? 'Em desenvolvimento' : polo.score === 2 ? 'Consolidado' : 'Referência'}
                </Text>
              </View>
            </View>
          </View>
        )}
      </GlassCard>

      {/* ── DESCRIÇÃO ── */}
      {polo.descricao ? (
        <GlassCard>
          <Text style={styles.cardTitle}>Sobre o Polo</Text>
          <Text style={styles.cardText}>{polo.descricao}</Text>
        </GlassCard>
      ) : null}

      {/* ── MUNICÍPIOS — DADOS DO CENSO 2022 ── */}
      {municipios.length > 0 && (
        <GlassCard>
          <Text style={styles.cardTitle}>
            Municípios ({municipios.length})
          </Text>
          {municipios.map((m: any, idx: number) => {
            const ufCode = m.cd_ibge ? String(m.cd_ibge).substring(0, 2) : null;
            const uf = ufCode ? (UF_SIGLA[ufCode] ?? null) : null;
            const isSede = m.id === polo.id_sede_municipio;
            const temCenso = m.populacao || m.num_familias || m.renda_media_pop;
            return (
              <View
                key={m.id}
                style={[styles.munRow, idx === municipios.length - 1 && { borderBottomWidth: 0 }]}
              >
                <View style={styles.munHeader}>
                  {uf ? (
                    <View style={styles.ufBadge}>
                      <Text style={styles.ufBadgeText}>{uf}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.munNome} numberOfLines={2}>{m.nome}</Text>
                  {isSede && (
                    <View style={styles.sedeBadge}>
                      <Text style={styles.sedeBadgeText}>Sede</Text>
                    </View>
                  )}
                </View>
                {temCenso ? (
                  <View style={styles.munCensoGrid}>
                    {m.populacao ? (
                      <View style={styles.munCensoItem}>
                        <Ionicons name="people-outline" size={13} color={COLORS.primary} />
                        <Text style={styles.munCensoVal}>{fNum(m.populacao)}</Text>
                        <Text style={styles.munCensoLabel}>hab.</Text>
                      </View>
                    ) : null}
                    {m.num_familias ? (
                      <View style={styles.munCensoItem}>
                        <Ionicons name="home-outline" size={13} color={COLORS.primary} />
                        <Text style={styles.munCensoVal}>{fNum(m.num_familias)}</Text>
                        <Text style={styles.munCensoLabel}>fam.</Text>
                      </View>
                    ) : null}
                    {m.renda_media_pop ? (
                      <View style={styles.munCensoItem}>
                        <Ionicons name="cash-outline" size={13} color={COLORS.success} />
                        <Text style={[styles.munCensoVal, { color: COLORS.success }]}>
                          {fBRL(m.renda_media_pop)}
                        </Text>
                        <Text style={styles.munCensoLabel}>renda méd.</Text>
                      </View>
                    ) : null}
                  </View>
                ) : (
                  <Text style={styles.munSemDados}>Sem dados do Censo 2022</Text>
                )}
              </View>
            );
          })}
        </GlassCard>
      )}

      {/* ── PROJETOS ── */}
      <GlassCard>
        <View style={styles.previewHeader}>
          <Text style={styles.cardTitle}>Projetos</Text>
          {projetos.length > 0 && (
            <TouchableOpacity
              onPress={() => navigation.push('ProjetosList', { polo_id: id, polo_nome: polo.nome })}
              activeOpacity={0.7}
            >
              <Text style={styles.verTodosLink}>Ver todos</Text>
            </TouchableOpacity>
          )}
        </View>
        {projetos.length === 0 ? (
          <Text style={styles.previewEmpty}>Nenhum projeto neste polo</Text>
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

      {/* ── NOTÍCIAS ── */}
      <GlassCard>
        <View style={styles.previewHeader}>
          <Text style={styles.cardTitle}>Notícias</Text>
          <TouchableOpacity
            onPress={() => navigation.push('NoticiasList', {})}
            activeOpacity={0.7}
          >
            <Text style={styles.verTodosLink}>Ver todas</Text>
          </TouchableOpacity>
        </View>
        {noticias.length === 0 ? (
          <Text style={styles.previewEmpty}>Nenhuma notícia disponível</Text>
        ) : (
          noticias.map((pub: any, idx: number) => {
            const dateStr = pub.published_at ?? pub.created_at;
            const date = dateStr
              ? new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
              : null;
            return (
              <TouchableOpacity
                key={pub.id}
                style={[styles.previewRow, idx === noticias.length - 1 && { borderBottomWidth: 0 }]}
                onPress={() => navigation.push('PublicacaoDetalhe', { id: pub.id, titulo: pub.titulo })}
                activeOpacity={0.7}
              >
                <View style={styles.previewRowLeft}>
                  <Ionicons name="newspaper-outline" size={16} color={COLORS.info} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.previewRowTitle} numberOfLines={2}>{pub.titulo}</Text>
                    {date ? <Text style={styles.previewRowSub}>{date}</Text> : null}
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={14} color={COLORS.textSecondary} />
              </TouchableOpacity>
            );
          })
        )}
      </GlassCard>

      {/* ── ATORES POR TIPO ── */}
      {grupos.map((grupo) => (
        <GlassCard key={grupo.nome}>
          <View style={styles.grupoHeader}>
            <View style={[styles.grupoDot, { backgroundColor: grupo.cor }]} />
            <Text style={styles.cardTitle}>{grupo.nome.replace(/^\d+\.\s*/, '')}</Text>
            <View style={[styles.grupoBadge, { backgroundColor: grupo.cor + '20' }]}>
              <Text style={[styles.grupoBadgeText, { color: grupo.cor }]}>{grupo.atores.length}</Text>
            </View>
          </View>
          {grupo.atores.map((ator: any, idx: number) => {
            const isPlaceholder = /^Ator\s+\d+$/i.test(ator.nome?.trim() ?? '');
            const nomePrincipal = ator.razao_social || ator.nome;
            const sub = ator.razao_social && !isPlaceholder ? ator.nome : ator.email ?? null;
            return (
              <TouchableOpacity
                key={ator.id}
                style={[styles.atorRow, idx === grupo.atores.length - 1 && { borderBottomWidth: 0 }]}
                onPress={() => navigation.push('AtorDetalhe', { id: ator.id, nome: nomePrincipal })}
                activeOpacity={0.7}
              >
                <View style={[styles.atorAvatar, { backgroundColor: grupo.cor + '15' }]}>
                  <Ionicons name="person" size={16} color={grupo.cor} />
                </View>
                <View style={styles.atorInfo}>
                  <Text style={styles.atorNome} numberOfLines={2}>{nomePrincipal}</Text>
                  {sub ? <Text style={styles.atorSub} numberOfLines={1}>{sub}</Text> : null}
                </View>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>
            );
          })}
        </GlassCard>
      ))}

      {atores.length === 0 && (
        <GlassCard>
          <View style={styles.emptyAtores}>
            <Ionicons name="people-outline" size={36} color={COLORS.textSecondary} />
            <Text style={styles.emptyAtoresText}>Nenhum ator cadastrado neste polo</Text>
          </View>
        </GlassCard>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: 12, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: COLORS.textSecondary, fontSize: 15 },

  hero: {
    backgroundColor: '#7C3AED',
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
  heroCodigo: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  mapBanner: {
    height: 180,
    marginHorizontal: 16,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  mapWebView: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  mapLabel: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  mapLabelText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  kpiRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  kpiCard: {
    flex: 1, padding: 14, alignItems: 'center', gap: 4, marginHorizontal: 0,
  },
  kpiValue: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  kpiLabel: { fontSize: 11, color: COLORS.textSecondary },

  cardTitle: {
    fontSize: 12, fontWeight: '700', color: COLORS.textSecondary,
    letterSpacing: 0.5, marginBottom: 12, textTransform: 'uppercase',
  },
  cardText: { fontSize: 14, color: COLORS.text, lineHeight: 22 },

  infoRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '600', color: COLORS.text },

  grupoHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12,
  },
  grupoDot: { width: 10, height: 10, borderRadius: 5 },
  grupoBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginLeft: 'auto' },
  grupoBadgeText: { fontSize: 12, fontWeight: '700' },

  atorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  atorAvatar: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
  },
  atorInfo: { flex: 1 },
  atorNome: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  atorSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },

  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  scoreLabel: { fontSize: 12, color: COLORS.textSecondary, marginLeft: 4 },

  emptyAtores: { alignItems: 'center', paddingVertical: 20, gap: 8 },
  emptyAtoresText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },

  indicadorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  indicadorItem: {
    flex: 1, minWidth: '40%', alignItems: 'center', paddingVertical: 10,
    backgroundColor: COLORS.background, borderRadius: 10,
  },
  indicadorVal: { fontSize: 18, fontWeight: '800', color: '#7C3AED' },
  indicadorLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },

  // Municípios / Censo
  munRow: {
    paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    gap: 6,
  },
  munHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  munNome: { fontSize: 14, fontWeight: '600', color: COLORS.text, flex: 1 },
  ufBadge: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
  },
  ufBadgeText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  sedeBadge: {
    backgroundColor: '#7C3AED15',
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8,
  },
  sedeBadgeText: { fontSize: 10, fontWeight: '700', color: '#7C3AED' },
  munCensoGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2,
  },
  munCensoItem: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.background, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  munCensoVal: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  munCensoLabel: { fontSize: 11, color: COLORS.textSecondary },
  munSemDados: { fontSize: 12, color: COLORS.textSecondary, fontStyle: 'italic', marginTop: 2 },

  // Preview boxes (projetos / notícias)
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
