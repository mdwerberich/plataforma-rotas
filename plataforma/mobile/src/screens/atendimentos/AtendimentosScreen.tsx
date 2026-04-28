import React, { useEffect, useState } from 'react';
import {
  View, FlatList, StyleSheet, TextInput, RefreshControl,
  ActivityIndicator, TouchableOpacity, Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getAtendimentos } from '../../api/endpoints';
import { Atendimento } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { COLORS, RADIUS } from '../../utils/theme';

export default function AtendimentosScreen({ navigation }: any) {
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  async function load(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await getAtendimentos({ search: search || undefined });
      setAtendimentos(res.items ?? []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, [search]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar atendimentos..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* FAB - Novo Atendimento */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NovoAtendimento')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {loading && atendimentos.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={atendimentos}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={COLORS.primary} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="clipboard-outline"
              title="Nenhum atendimento"
              subtitle="Toque no + para registrar um novo atendimento"
            />
          }
          renderItem={({ item }) => (
            <Card
              title={item.descricao}
              subtitle={[item.tipo, (item as any).polos?.nome].filter(Boolean).join(' • ')}
              badge={item.status === 'aberto' ? 'Aberto' : item.status === 'em_atendimento' ? 'Em Atendimento' : 'Encerrado'}
              badgeColor={item.status === 'encerrado' ? COLORS.success : item.status === 'em_atendimento' ? COLORS.info : COLORS.warning}
              onPress={() => navigation.navigate('AtendimentoDetalhe', { atendimento: item })}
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
  list: { paddingHorizontal: 16, paddingBottom: 80 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    zIndex: 10,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
});
