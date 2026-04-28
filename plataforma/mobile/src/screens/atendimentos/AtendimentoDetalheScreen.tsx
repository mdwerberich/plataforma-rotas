import React from 'react';
import {
  View, Text, ScrollView, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, statusColor, statusLabel } from '../../utils/theme';
import GlassCard from '../../components/GlassCard';

const TIPO_LABELS: Record<string, string> = {
  duvida: 'Dúvida',
  reclamacao: 'Reclamação',
  sugestao: 'Sugestão',
  solicitacao: 'Solicitação',
  elogio: 'Elogio',
};

const CLASSIFICACAO_LABELS: Record<string, string> = {
  tecnico: 'Técnico',
  administrativo: 'Administrativo',
  comercial: 'Comercial',
  juridico: 'Jurídico',
  outro: 'Outro',
};

export default function AtendimentoDetalheScreen({ route }: any) {
  const { atendimento } = route.params;
  const statusCor = statusColor(atendimento.status);

  function formatDate(str: string) {
    return new Date(str).toLocaleDateString('pt-BR', {
      day: '2-digit', month: 'long', year: 'numeric',
    });
  }

  const poloNome = atendimento.polo?.nome ?? (atendimento as any).polos?.nome;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── HERO ── */}
      <View style={[styles.hero, { backgroundColor: statusCor }]}>
        <View style={styles.heroBadge}>
          <Ionicons name="clipboard" size={13} color="#fff" />
          <Text style={styles.heroBadgeText}>ATENDIMENTO #{atendimento.id}</Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
          <Text style={styles.statusPillText}>{statusLabel(atendimento.status)}</Text>
        </View>
      </View>

      {/* ── DETALHES ── */}
      <GlassCard>
        <Text style={styles.cardTitle}>Detalhes</Text>

        {atendimento.tipo && (
          <View style={styles.infoRow}>
            <Ionicons name="pricetag-outline" size={17} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Tipo</Text>
              <Text style={styles.infoValue}>
                {TIPO_LABELS[atendimento.tipo] ?? atendimento.tipo}
              </Text>
            </View>
          </View>
        )}
        {atendimento.classificacao && (
          <View style={styles.infoRow}>
            <Ionicons name="git-branch-outline" size={17} color="#7C3AED" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Classificação</Text>
              <Text style={styles.infoValue}>
                {CLASSIFICACAO_LABELS[atendimento.classificacao] ?? atendimento.classificacao}
              </Text>
            </View>
          </View>
        )}
        {poloNome && (
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={17} color={COLORS.success} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Polo</Text>
              <Text style={styles.infoValue}>{poloNome}</Text>
            </View>
          </View>
        )}
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <Ionicons name="calendar-outline" size={17} color={COLORS.textSecondary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Registrado em</Text>
            <Text style={styles.infoValue}>{formatDate(atendimento.created_at)}</Text>
          </View>
        </View>
      </GlassCard>

      {/* ── DESCRIÇÃO ── */}
      <GlassCard>
        <Text style={styles.cardTitle}>Descrição</Text>
        <Text style={styles.descricao}>{atendimento.descricao}</Text>
      </GlassCard>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: 12, paddingBottom: 40 },

  hero: { padding: 24, paddingTop: 28, gap: 10 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20,
  },
  heroBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff', letterSpacing: 1 },
  statusPill: {
    alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
  },
  statusPillText: { fontSize: 12, fontWeight: '700', color: '#fff' },

  cardTitle: {
    fontSize: 12, fontWeight: '700', color: COLORS.textSecondary,
    letterSpacing: 0.5, marginBottom: 12, textTransform: 'uppercase',
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '600', color: COLORS.text },

  descricao: { fontSize: 15, color: COLORS.text, lineHeight: 26 },
});
