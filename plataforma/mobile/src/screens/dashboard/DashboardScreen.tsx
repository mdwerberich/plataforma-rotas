import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getDashboard, getDadosTerritoriaisDashboard } from '../../api/endpoints';
import { useAuthStore } from '../../store/authStore';
import { DashboardData } from '../../types';
import { COLORS, RADIUS, SHADOWS } from '../../utils/theme';
import { fNum, fBRL, fVol } from '../../utils/format';
import GlassCard from '../../components/GlassCard';

type KpiDef = {
  key: keyof DashboardData;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  fmt?: 'num' | 'brl' | 'vol';
};

const TERRITORIAL: KpiDef[] = [
  { key: 'total_rotas',      label: 'Rotas',       icon: 'map-outline',        color: '#1351B4' },
  { key: 'total_polos',      label: 'Polos',        icon: 'location-outline',   color: '#155BCB' },
  { key: 'total_ufs',        label: 'UFs',          icon: 'flag-outline',       color: '#0C326F' },
  { key: 'total_municipios', label: 'Municípios',   icon: 'business-outline',   color: '#0069C0' },
  { key: 'total_populacao',  label: 'Habitantes',   icon: 'people-circle-outline', color: '#2563EB', fmt: 'num' },
  { key: 'total_familias',   label: 'Famílias',     icon: 'home-outline',       color: '#1D4ED8', fmt: 'num' },
  { key: 'renda_media_pop',  label: 'Renda Média Pop.', icon: 'cash-outline',   color: '#1E40AF', fmt: 'brl' },
];

const ATORES: KpiDef[] = [
  { key: 'total_atores',        label: 'Atores',         icon: 'people-outline',    color: '#7C3AED' },
  { key: 'total_membros',       label: 'Cooperados',     icon: 'person-add-outline', color: '#6D28D9', fmt: 'num' },
  { key: 'renda_media_atores',  label: 'Renda Média',    icon: 'trending-up-outline', color: '#5B21B6', fmt: 'brl' },
];

const PRODUCAO: KpiDef[] = [
  { key: 'total_volume_producao', label: 'Volume',       icon: 'cube-outline',       color: '#168821', fmt: 'vol' },
  { key: 'total_valor_producao',  label: 'Valor',        icon: 'wallet-outline',     color: '#15803D', fmt: 'brl' },
  { key: 'total_itens_producao',  label: 'Itens Produz.', icon: 'list-outline',      color: '#166534' },
];

function kpiValue(card: KpiDef, data: DashboardData): string {
  const v = data[card.key] as number;
  if (card.fmt === 'brl') return fBRL(v);
  if (card.fmt === 'vol') return fVol(v);
  if (card.fmt === 'num') return fNum(v);
  return String(v ?? 0);
}

function KpiGrid({ cards, data }: { cards: KpiDef[]; data: DashboardData }) {
  return (
    <View style={styles.kpiGrid}>
      {cards.map((card) => (
        <GlassCard key={card.key} style={[styles.kpiCard, { borderTopColor: card.color }]}>
          <Ionicons name={card.icon} size={22} color={card.color} />
          <Text style={[styles.kpiValue, { color: card.color }]}>
            {kpiValue(card, data)}
          </Text>
          <Text style={styles.kpiLabel}>{card.label}</Text>
        </GlassCard>
      ))}
    </View>
  );
}

export default function DashboardScreen({ navigation }: any) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const profile = useAuthStore((s) => s.profile);
  const logout = useAuthStore((s) => s.logout);

  async function load(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [dashboard, territorial] = await Promise.all([
        getDashboard(),
        getDadosTerritoriaisDashboard().catch(() => ({})),
      ]);
      setData({ ...dashboard, ...territorial });
    } catch {
      // silencia erro no dashboard
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const d = data!;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={COLORS.primary} />}
    >
      {/* Cabeçalho */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {profile?.nome?.split(' ')[0] ?? 'Usuário'}</Text>
          <Text style={styles.subGreeting}>Plataforma Digital ROTAS</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ── Alcance Territorial ── */}
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionDot, { backgroundColor: '#1351B4' }]} />
        <Text style={styles.sectionTitle}>Alcance Territorial</Text>
      </View>
      <KpiGrid cards={TERRITORIAL} data={d} />

      {/* ── Atores Econômicos ── */}
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionDot, { backgroundColor: '#7C3AED' }]} />
        <Text style={styles.sectionTitle}>Atores Econômicos</Text>
      </View>
      <KpiGrid cards={ATORES} data={d} />

      {/* ── Produção ── */}
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionDot, { backgroundColor: '#168821' }]} />
        <Text style={styles.sectionTitle}>Produção</Text>
      </View>
      <KpiGrid cards={PRODUCAO} data={d} />

      {/* Atalhos rápidos */}
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionDot, { backgroundColor: COLORS.textSecondary }]} />
        <Text style={styles.sectionTitle}>Acesso Rápido</Text>
      </View>
      <View style={styles.shortcutsGrid}>
        {SHORTCUTS.map((s) => (
          <TouchableOpacity
            key={s.label}
            style={styles.shortcutCard}
            onPress={() => navigation.navigate(s.tab)}
            activeOpacity={0.75}
          >
            <View style={[styles.shortcutIcon, { backgroundColor: s.color + '20' }]}>
              <Ionicons name={s.icon} size={26} color={s.color} />
            </View>
            <Text style={styles.shortcutLabel}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const SHORTCUTS = [
  { label: 'Rotas',        icon: 'map'       as const, color: '#1351B4', tab: 'Rotas' },
  { label: 'Polos',        icon: 'location'  as const, color: '#155BCB', tab: 'Polos' },
  { label: 'Projetos',     icon: 'folder'    as const, color: '#168821', tab: 'Projetos' },
  { label: 'Atendimentos', icon: 'clipboard' as const, color: '#E52207', tab: 'Atendimentos' },
  { label: 'Notícias',     icon: 'newspaper' as const, color: '#0C326F', tab: 'Notícias' },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },

  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 56, paddingBottom: 24, paddingHorizontal: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  greeting:    { fontSize: 20, fontWeight: '700', color: '#fff' },
  subGreeting: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  logoutBtn:   { padding: 8, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.15)' },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 20, marginTop: 22, marginBottom: 10,
  },
  sectionDot:  { width: 10, height: 10, borderRadius: 5 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },

  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8 },
  kpiCard: {
    borderTopWidth: 3, alignItems: 'center', paddingVertical: 14,
    width: '30%', flexGrow: 1, marginHorizontal: 0,
  },
  kpiValue: { fontSize: 18, fontWeight: '800', marginTop: 6 },
  kpiLabel: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },

  shortcutsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 10, paddingBottom: 40,
  },
  shortcutCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 16, alignItems: 'center', width: '30%', flexGrow: 1,
    ...SHADOWS.sm,
  },
  shortcutIcon: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  shortcutLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text, textAlign: 'center' },
});
