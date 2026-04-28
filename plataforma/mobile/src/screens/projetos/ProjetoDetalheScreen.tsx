import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { COLORS, RADIUS, statusColor, statusLabel } from '../../utils/theme';
import GlassCard from '../../components/GlassCard';

function formatCurrency(value?: number) {
  if (!value) return '—';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(str?: string) {
  if (!str) return '—';
  const [year, month, day] = str.split('-');
  return `${day}/${month}/${year}`;
}

function progressPercent(previsto?: number, executado?: number): number {
  if (!previsto || !executado) return 0;
  return Math.min(100, Math.round((executado / previsto) * 100));
}

export default function ProjetoDetalheScreen({ route, navigation }: any) {
  const { id } = route.params;

  const [projeto, setProjeto] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('projetos')
        .select('*, rotas(nome), polos(nome), eixos(nome)')
        .eq('id', id)
        .single();
      setProjeto(data);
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

  if (!projeto) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Projeto não encontrado.</Text>
      </View>
    );
  }

  const cor = statusColor(projeto.status);
  const pct = progressPercent(projeto.vl_previsto, projeto.vl_executado);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* ── HERO ── */}
      <View style={[styles.hero, { backgroundColor: cor }]}>
        <View style={styles.heroBadge}>
          <Ionicons name="folder" size={14} color="#fff" />
          <Text style={styles.heroBadgeText}>PROJETO</Text>
        </View>
        {projeto.codigo && <Text style={styles.heroCodigo}>Cód. {projeto.codigo}</Text>}
        <Text style={styles.heroTitle}>{projeto.nome}</Text>
        <View style={[styles.statusPill, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
          <Text style={styles.statusPillText}>{statusLabel(projeto.status)}</Text>
        </View>
      </View>

      {/* ── CONTEXTO ── */}
      <GlassCard>
        <Text style={styles.cardTitle}>Contexto</Text>
        {projeto.rotas?.nome && (
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => navigation.navigate('RotaDetalhe', { id: projeto.id_rota, nome: projeto.rotas.nome })}
            activeOpacity={0.7}
          >
            <Ionicons name="map-outline" size={17} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Rota</Text>
              <Text style={styles.infoValue}>{projeto.rotas.nome}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
        {projeto.polos?.nome && (
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => navigation.navigate('PoloDetalhe', { id: projeto.id_polo, nome: projeto.polos.nome })}
            activeOpacity={0.7}
          >
            <Ionicons name="location-outline" size={17} color="#7C3AED" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Polo</Text>
              <Text style={styles.infoValue}>{projeto.polos.nome}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
        {projeto.eixos?.nome && (
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Ionicons name="git-branch-outline" size={17} color={COLORS.warning} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Eixo</Text>
              <Text style={styles.infoValue}>{projeto.eixos.nome}</Text>
            </View>
          </View>
        )}
        {!projeto.rotas?.nome && !projeto.polos?.nome && !projeto.eixos?.nome && (
          <Text style={styles.emptyText}>Sem informações de contexto.</Text>
        )}
      </GlassCard>

      {/* ── PRAZO ── */}
      <GlassCard>
        <Text style={styles.cardTitle}>Prazo</Text>
        <View style={styles.prazoRow}>
          <View style={styles.prazoItem}>
            <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
            <Text style={styles.prazoLabel}>Início</Text>
            <Text style={styles.prazoValue}>{formatDate(projeto.periodo_inicio)}</Text>
          </View>
          <View style={styles.prazoDivider} />
          <View style={styles.prazoItem}>
            <Ionicons name="flag-outline" size={18} color={COLORS.error} />
            <Text style={styles.prazoLabel}>Fim</Text>
            <Text style={styles.prazoValue}>{formatDate(projeto.periodo_fim)}</Text>
          </View>
        </View>
      </GlassCard>

      {/* ── ORÇAMENTO ── */}
      {(projeto.vl_previsto || projeto.vl_executado) ? (
        <GlassCard>
          <Text style={styles.cardTitle}>Orçamento</Text>
          <View style={styles.orcRow}>
            <View style={styles.orcItem}>
              <Text style={styles.orcLabel}>Previsto</Text>
              <Text style={styles.orcValue}>{formatCurrency(projeto.vl_previsto)}</Text>
            </View>
            <View style={styles.orcItem}>
              <Text style={styles.orcLabel}>Executado</Text>
              <Text style={[styles.orcValue, { color: cor }]}>{formatCurrency(projeto.vl_executado)}</Text>
            </View>
          </View>
          {projeto.vl_previsto ? (
            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Execução financeira</Text>
                <Text style={[styles.progressPct, { color: cor }]}>{pct}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: cor }]} />
              </View>
            </View>
          ) : null}
        </GlassCard>
      ) : null}

      {/* ── OBJETIVO ── */}
      {projeto.objetivo ? (
        <GlassCard>
          <Text style={styles.cardTitle}>Objetivo</Text>
          <Text style={styles.cardText}>{projeto.objetivo}</Text>
        </GlassCard>
      ) : null}

      {/* ── JUSTIFICATIVA ── */}
      {projeto.justificativa ? (
        <GlassCard>
          <Text style={styles.cardTitle}>Justificativa</Text>
          <Text style={styles.cardText}>{projeto.justificativa}</Text>
        </GlassCard>
      ) : null}

      {/* ── BENEFICIÁRIOS ── */}
      {projeto.beneficiarios ? (
        <GlassCard>
          <Text style={styles.cardTitle}>Beneficiários</Text>
          <Text style={styles.cardText}>{projeto.beneficiarios}</Text>
        </GlassCard>
      ) : null}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: 12, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: COLORS.textSecondary, fontSize: 14 },

  hero: {
    padding: 24, paddingTop: 28, gap: 8,
  },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20,
  },
  heroBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff', letterSpacing: 1 },
  heroCodigo: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#fff', lineHeight: 28 },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
  },
  statusPillText: { fontSize: 12, fontWeight: '700', color: '#fff' },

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

  prazoRow: { flexDirection: 'row', alignItems: 'center' },
  prazoItem: { flex: 1, alignItems: 'center', gap: 4 },
  prazoDivider: { width: 1, height: 50, backgroundColor: COLORS.border },
  prazoLabel: { fontSize: 12, color: COLORS.textSecondary },
  prazoValue: { fontSize: 16, fontWeight: '700', color: COLORS.text },

  orcRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  orcItem: { flex: 1, backgroundColor: COLORS.background, borderRadius: RADIUS.sm, padding: 12 },
  orcLabel: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 4 },
  orcValue: { fontSize: 15, fontWeight: '700', color: COLORS.text },

  progressSection: { gap: 6 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { fontSize: 12, color: COLORS.textSecondary },
  progressPct: { fontSize: 12, fontWeight: '700' },
  progressTrack: {
    height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4 },
});
