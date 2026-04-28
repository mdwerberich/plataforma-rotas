import React, { useEffect, useState } from 'react';
import {
  View, FlatList, StyleSheet, TextInput, RefreshControl,
  ActivityIndicator, Text, TouchableOpacity, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getPublicacoes } from '../../api/endpoints';
import { Publicacao } from '../../types';
import EmptyState from '../../components/EmptyState';
import { COLORS, RADIUS, SHADOWS } from '../../utils/theme';

export default function PublicacoesScreen({ navigation }: any) {
  const [items, setItems] = useState<Publicacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  async function load(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await getPublicacoes({ search: search || undefined });
      setItems(res.items ?? []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, [search]);

  function formatDate(str: string) {
    return new Date(str).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar notícias..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={COLORS.primary} />
          }
          ListEmptyComponent={<EmptyState icon="newspaper-outline" title="Nenhuma publicação" />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.newsCard}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('PublicacaoDetalhe', { id: item.id, titulo: item.titulo })}
            >
              <View style={styles.newsMeta}>
                <View style={styles.newsTypeBadge}>
                  <Text style={styles.newsTypeText}>{item.tipo}</Text>
                </View>
                <Text style={styles.newsDate}>{formatDate(item.created_at)}</Text>
              </View>
              <Text style={styles.newsTitle} numberOfLines={2}>{item.titulo}</Text>
              <Text style={styles.newsPreview} numberOfLines={3}>{item.conteudo}</Text>
              {item.autor ? <Text style={styles.newsAuthor}>Por {item.autor}</Text> : null}
            </TouchableOpacity>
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
  newsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.sm,
  },
  newsMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  newsTypeBadge: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  newsTypeText: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  newsDate: { fontSize: 11, color: COLORS.textSecondary },
  newsTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 6, lineHeight: 22 },
  newsPreview: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  newsAuthor: { fontSize: 11, color: COLORS.primary, marginTop: 8, fontWeight: '600' },
});
