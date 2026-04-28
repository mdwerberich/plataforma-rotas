import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getRotas } from '../../api/endpoints';
import { Rota } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { COLORS, RADIUS } from '../../utils/theme';

export default function RotasScreen({ navigation }: any) {
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  async function load(p = 1, isRefresh = false) {
    if (isRefresh) { setRefreshing(true); setPage(1); }
    else if (p === 1) setLoading(true);

    try {
      const res = await getRotas({ page: p, search: search || undefined });
      if (p === 1 || isRefresh) {
        setRotas(res.items ?? []);
      } else {
        setRotas((prev) => [...prev, ...(res.items ?? [])]);
      }
      setHasMore((res.items?.length ?? 0) > 0 && p < (res.pages ?? 1));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(1); }, [search]);

  function loadMore() {
    if (!hasMore || loading) return;
    const next = page + 1;
    setPage(next);
    load(next);
  }

  return (
    <View style={styles.container}>
      {/* Busca */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar rotas..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
      </View>

      {loading && rotas.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={rotas}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(1, true)} tintColor={COLORS.primary} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <EmptyState icon="map-outline" title="Nenhuma rota encontrada" subtitle="Tente outro termo de busca" />
          }
          renderItem={({ item }) => (
            <Card
              title={item.nome}
              subtitle={item.regiao?.nome}
              badge={item.ativo ? 'Ativa' : 'Inativa'}
              badgeColor={item.ativo ? COLORS.success : COLORS.error}
              onPress={() => navigation.navigate('RotaDetalhe', { id: item.id, nome: item.nome })}
              right={
                <View style={styles.stats}>
                  <Text style={styles.statText}>🏘️ {(item as any).total_polos ?? 0} polos</Text>
                  <Text style={styles.statText}>👥 {(item as any).total_atores ?? 0} atores</Text>
                </View>
              }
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
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stats: { alignItems: 'flex-end', gap: 2 },
  statText: { fontSize: 11, color: COLORS.textSecondary },
});
