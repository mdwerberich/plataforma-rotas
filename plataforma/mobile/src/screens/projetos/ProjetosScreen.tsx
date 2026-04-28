import React, { useEffect, useState } from 'react';
import {
  View, FlatList, StyleSheet, TextInput, RefreshControl, ActivityIndicator,
  TouchableOpacity, Text, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getProjetos, getRotas } from '../../api/endpoints';
import { Projeto } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { COLORS, RADIUS, statusColor, statusLabel } from '../../utils/theme';

export default function ProjetosScreen({ route, navigation }: any) {
  const poloId: number | null = route?.params?.polo_id ?? null;
  const rotaIdParam: number | null = route?.params?.rota_id ?? null;

  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [erro, setErro] = useState<string | null>(null);

  const [rotas, setRotas] = useState<any[]>([]);
  const [rotaSel, setRotaSel] = useState<number | null>(null);

  // Carrega rotas para o filtro
  useEffect(() => {
    getRotas({ page: 1 }).then((res) => setRotas(res.items ?? [])).catch(() => {});
  }, []);

  async function load(p = 1, isRefresh = false) {
    if (isRefresh) { setRefreshing(true); setPage(1); }
    else if (p === 1) setLoading(true);
    setErro(null);
    try {
      const res = await getProjetos({
        page: p,
        search: search || undefined,
        rota_id: rotaIdParam ?? rotaSel ?? undefined,
        polo_id: poloId ?? undefined,
      });
      if (p === 1 || isRefresh) {
        setProjetos(res.items ?? []);
      } else {
        setProjetos((prev) => [...prev, ...(res.items ?? [])]);
      }
      setHasMore((res.items?.length ?? 0) > 0 && p < (res.pages ?? 1));
    } catch (err: any) {
      setErro(err?.message ?? 'Erro ao carregar projetos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function loadMore() {
    if (!hasMore || loading) return;
    const next = page + 1;
    setPage(next);
    load(next);
  }

  useEffect(() => { load(1); }, [search, rotaSel]);

  function selecionarRota(id: number | null) {
    setRotaSel((prev) => (prev === id ? null : id));
  }

  return (
    <View style={styles.container}>

      {/* Busca */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar projetos..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Filtro por Rota — oculto quando aberto a partir de um polo ou rota específica */}
      {!poloId && !rotaIdParam && (
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>ROTA</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            <TouchableOpacity
              style={[styles.chip, !rotaSel && styles.chipActive]}
              onPress={() => selecionarRota(null)}
            >
              <Text style={[styles.chipText, !rotaSel && styles.chipTextActive]}>Todas</Text>
            </TouchableOpacity>
            {rotas.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[styles.chip, rotaSel === r.id && styles.chipActive]}
                onPress={() => selecionarRota(r.id)}
              >
                <Text style={[styles.chipText, rotaSel === r.id && styles.chipTextActive]} numberOfLines={1}>
                  {r.nome.replace(/^Rota d[aeo] /i, '')}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}


      {erro ? (
        <View style={styles.center}>
          <Text style={{ color: COLORS.textSecondary, textAlign: 'center', padding: 24 }}>
            {erro}
          </Text>
          <TouchableOpacity onPress={() => load(1)} style={{ marginTop: 8 }}>
            <Text style={{ color: COLORS.primary, fontWeight: '600' }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : loading && projetos.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={projetos}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(1, true)} tintColor={COLORS.primary} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState icon="folder-outline" title="Nenhum projeto encontrado" />}
          renderItem={({ item }) => (
            <Card
              title={item.nome}
              subtitle={(item as any).rotas?.nome ?? (item as any).polos?.nome ?? item.objetivo}
              badge={statusLabel(item.status)}
              badgeColor={statusColor(item.status)}
              onPress={() => navigation.navigate('ProjetoDetalhe', { id: item.id, nome: item.nome })}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    margin: 16,
    marginBottom: 8,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  filterSection: { paddingBottom: 6 },
  filterLabel: {
    fontSize: 10, fontWeight: '700', color: COLORS.textSecondary,
    letterSpacing: 0.8, paddingHorizontal: 16, marginBottom: 6,
  },
  filterRow: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, maxWidth: 160,
    backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  list: { paddingHorizontal: 16, paddingBottom: 20, paddingTop: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
