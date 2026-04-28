import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  TouchableOpacity, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { COLORS } from '../../utils/theme';
import GlassCard from '../../components/GlassCard';

const TIPO_CORES: Record<number, string> = {
  1: COLORS.success,
  2: COLORS.info,
  3: '#7C3AED',
  4: COLORS.warning,
  6: COLORS.secondary,
};

function InfoRow({
  icon,
  label,
  value,
  color,
  onPress,
}: {
  icon: any;
  label: string;
  value: string;
  color?: string;
  onPress?: () => void;
}) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper style={styles.infoRow} onPress={onPress} activeOpacity={0.7}>
      <Ionicons name={icon} size={18} color={color ?? COLORS.primary} />
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, color ? { color } : {}]}>{value}</Text>
      </View>
      {onPress && <Ionicons name="open-outline" size={15} color={COLORS.textSecondary} />}
    </Wrapper>
  );
}

export default function AtorDetalheScreen({ route, navigation }: any) {
  const { id } = route.params;

  const [ator, setAtor] = useState<any>(null);
  const [polos, setPolos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [atorRes, poloRes] = await Promise.all([
        supabase
          .from('atores')
          .select('*, ator_tipos(id, nome)')
          .eq('id', id)
          .single(),
        supabase
          .from('ator_polo')
          .select('polos(id, nome, id_rota)')
          .eq('id_ator', id),
      ]);

      setAtor(atorRes.data);
      setPolos(
        (poloRes.data ?? [])
          .map((r: any) => r.polos)
          .filter(Boolean)
          .sort((a: any, b: any) => a.nome.localeCompare(b.nome))
      );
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

  if (!ator) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Ator não encontrado.</Text>
      </View>
    );
  }

  const tipoId = ator.ator_tipos?.id ?? 0;
  const tipoCor = TIPO_CORES[tipoId] ?? COLORS.primary;
  const tipoNome = ator.ator_tipos?.nome?.replace(/^\d+\.\s*/, '') ?? 'Sem tipo';
  const isPlaceholder = /^Ator\s+\d+$/i.test(ator.nome?.trim() ?? '');
  const nomePrincipal = ator.razao_social || ator.nome;
  const nomeSec = ator.razao_social && !isPlaceholder ? ator.nome : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* ── HERO ── */}
      <View style={[styles.hero, { backgroundColor: tipoCor }]}>
        <View style={styles.heroBadge}>
          <Ionicons name="person" size={13} color="#fff" />
          <Text style={styles.heroBadgeText}>ATOR</Text>
        </View>
        <View style={styles.heroAvatar}>
          <Ionicons name="person" size={32} color={tipoCor} />
        </View>
        <Text style={styles.heroNome}>{nomePrincipal}</Text>
        {nomeSec && (
          <Text style={styles.heroInstituicao}>{nomeSec}</Text>
        )}
        <View style={[styles.tipoPill, { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
          <Text style={styles.tipoPillText}>{tipoNome}</Text>
        </View>
      </View>

      {/* ── STATUS ── */}
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: ator.ativo ? COLORS.success : COLORS.error }]} />
        <Text style={[styles.statusText, { color: ator.ativo ? COLORS.success : COLORS.error }]}>
          {ator.ativo ? 'Ativo' : 'Inativo'}
        </Text>
      </View>

      {/* ── CONTATO ── */}
      <GlassCard>
        <Text style={styles.cardTitle}>Contato</Text>

        {ator.email && (
          <InfoRow
            icon="mail-outline"
            label="E-mail"
            value={ator.email}
            color={COLORS.info}
            onPress={() => Linking.openURL(`mailto:${ator.email}`)}
          />
        )}
        {ator.telefone && (
          <InfoRow
            icon="call-outline"
            label="Telefone"
            value={ator.telefone}
            onPress={() => Linking.openURL(`tel:${ator.telefone.replace(/\D/g, '')}`)}
          />
        )}
        {ator.cpf_cnpj && (
          <InfoRow
            icon="card-outline"
            label={ator.cpf_cnpj.replace(/\D/g, '').length > 11 ? 'CNPJ' : 'CPF'}
            value={ator.cpf_cnpj}
          />
        )}
        {!ator.email && !ator.telefone && !ator.cpf_cnpj && (
          <Text style={styles.emptyText}>Sem informações de contato.</Text>
        )}
      </GlassCard>

      {/* ── POLOS ── */}
      {polos.length > 0 && (
        <GlassCard>
          <Text style={styles.cardTitle}>Polos ({polos.length})</Text>
          {polos.map((polo: any, idx: number) => (
            <TouchableOpacity
              key={polo.id}
              style={[styles.poloRow, idx === polos.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => navigation.push('PoloDetalhe', { id: polo.id, nome: polo.nome })}
              activeOpacity={0.7}
            >
              <View style={styles.poloIcon}>
                <Ionicons name="location" size={16} color="#7C3AED" />
              </View>
              <View style={styles.poloInfo}>
                <Text style={styles.poloNome}>{polo.nome}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))}
        </GlassCard>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: 12, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: COLORS.textSecondary, fontSize: 14 },

  hero: { padding: 24, paddingTop: 28, alignItems: 'center', gap: 8 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20,
    alignSelf: 'flex-start',
  },
  heroBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff', letterSpacing: 1 },
  heroAvatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center', justifyContent: 'center',
    marginTop: 4,
  },
  heroNome: {
    fontSize: 20, fontWeight: '800', color: '#fff',
    textAlign: 'center', lineHeight: 26,
  },
  heroInstituicao: {
    fontSize: 13, color: 'rgba(255,255,255,0.82)',
    textAlign: 'center', lineHeight: 18,
  },
  tipoPill: {
    paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20,
  },
  tipoPillText: { fontSize: 12, fontWeight: '700', color: '#fff' },

  statusRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '600' },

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

  poloRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  poloIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#7C3AED15',
    alignItems: 'center', justifyContent: 'center',
  },
  poloInfo: { flex: 1 },
  poloNome: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  poloRota: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
});
