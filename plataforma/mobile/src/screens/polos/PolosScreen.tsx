import React, { useEffect, useState } from 'react';
import {
  View, FlatList, StyleSheet, TextInput, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getPolos } from '../../api/endpoints';
import { Polo } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { COLORS, RADIUS } from '../../utils/theme';

export default function PolosScreen({ navigation }: any) {
  const [polos, setPolos] = useState<Polo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  async function load(p = 1, isRefresh = false) {
    if (isRefresh) { setRefreshing(true); setPage(1); }
    else if (p === 1) setLoading(true);
    try {
      const res = await getPolos({ page: p, search: search || undefined });
      if (p === 1 || isRefresh) setPolos(res.items ?? []);
      else setPolos((prev) => [...prev, ...(res.items ?? [])]);
      setHasMore((res.items?.length ?? 0) > 0 && p < (res.pages ?? 1));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(1); }, [search]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar polos..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading && polos.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={polos}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(1, true)} tintColor={COLORS.primary} />
          }
          onEndReached={() => { if (hasMore) { const n = page + 1; setPage(n); load(n); } }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState icon="location-outline" title="Nenhum polo encontrado" />}
          renderItem={({ item }) => (
            <Card
              title={item.nome}
              subtitle={(item as any).rotas?.nome ?? (item as any).municipios?.nome}
              badge={item.ativo ? 'Ativo' : 'Inativo'}
              badgeColor={item.ativo ? COLORS.success : COLORS.error}
              onPress={() => navigation.navigate('PoloDetalhe', { id: item.id, nome: item.nome })}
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
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
