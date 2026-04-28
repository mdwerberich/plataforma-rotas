import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  TextInput, FlatList, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getEstados, getMunicipiosByUF } from '../api/ibge';
import { IbgeEstado, IbgeMunicipio } from '../types';
import { COLORS, RADIUS } from '../utils/theme';

// cache em memória para evitar requisições repetidas
const _estadosCache: IbgeEstado[] = [];
const _municipiosCache: Record<string, IbgeMunicipio[]> = {};

export interface MunicipioSelecionado {
  codigoIbge: number;
  nome: string;
  uf: string;
}

interface Props {
  label?: string;
  value: MunicipioSelecionado | null;
  onSelect: (m: MunicipioSelecionado | null) => void;
  placeholder?: string;
}

type Step = 'uf' | 'municipio';

export default function MunicipioPicker({
  label = 'Município',
  value,
  onSelect,
  placeholder = 'Selecionar município...',
}: Props) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('uf');
  const [ufSel, setUfSel] = useState<IbgeEstado | null>(null);
  const [search, setSearch] = useState('');
  const [estados, setEstados] = useState<IbgeEstado[]>([]);
  const [municipios, setMunicipios] = useState<IbgeMunicipio[]>([]);
  const [loading, setLoading] = useState(false);

  // Carrega estados ao abrir o modal
  useEffect(() => {
    if (!open) return;
    setStep('uf');
    setUfSel(null);
    setSearch('');
    loadEstados();
  }, [open]);

  async function loadEstados() {
    if (_estadosCache.length > 0) {
      setEstados(_estadosCache);
      return;
    }
    setLoading(true);
    try {
      const data = await getEstados();
      _estadosCache.push(...data);
      setEstados(data);
    } finally {
      setLoading(false);
    }
  }

  async function selectUF(estado: IbgeEstado) {
    setUfSel(estado);
    setStep('municipio');
    setSearch('');

    if (_municipiosCache[estado.sigla]) {
      setMunicipios(_municipiosCache[estado.sigla]);
      return;
    }
    setLoading(true);
    try {
      const data = await getMunicipiosByUF(estado.sigla);
      _municipiosCache[estado.sigla] = data;
      setMunicipios(data);
    } finally {
      setLoading(false);
    }
  }

  function selectMunicipio(m: IbgeMunicipio) {
    onSelect({ codigoIbge: m.id, nome: m.nome, uf: m.uf });
    setOpen(false);
  }

  const estadosFiltrados = estados.filter((e) =>
    e.nome.toLowerCase().includes(search.toLowerCase()) ||
    e.sigla.toLowerCase().includes(search.toLowerCase())
  );

  const municipiosFiltrados = municipios.filter((m) =>
    m.nome.toLowerCase().includes(search.toLowerCase())
  );

  const displayValue = value ? `${value.nome} / ${value.uf}` : null;

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity style={styles.selector} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <Text style={[styles.selectorText, !displayValue && styles.placeholder]} numberOfLines={1}>
          {displayValue ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={COLORS.textSecondary} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            {/* Cabeçalho */}
            <View style={styles.modalHeader}>
              {step === 'municipio' ? (
                <TouchableOpacity onPress={() => { setStep('uf'); setSearch(''); }} style={styles.backBtn}>
                  <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              ) : (
                <View style={{ width: 32 }} />
              )}
              <Text style={styles.modalTitle}>
                {step === 'uf' ? 'Selecionar Estado' : ufSel?.nome ?? 'Municípios'}
              </Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Busca */}
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder={step === 'uf' ? 'Buscar estado...' : 'Buscar município...'}
                placeholderTextColor={COLORS.textSecondary}
                value={search}
                onChangeText={setSearch}
                autoFocus
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            {/* Opção de limpar seleção */}
            {step === 'uf' && value && (
              <TouchableOpacity
                style={styles.clearOption}
                onPress={() => { onSelect(null); setOpen(false); }}
              >
                <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                <Text style={[styles.optionText, { color: COLORS.error }]}>Remover seleção</Text>
              </TouchableOpacity>
            )}

            {loading ? (
              <ActivityIndicator style={{ padding: 32 }} color={COLORS.primary} />
            ) : step === 'uf' ? (
              <FlatList
                data={estadosFiltrados}
                keyExtractor={(e) => e.sigla}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.option} onPress={() => selectUF(item)} activeOpacity={0.7}>
                    <View style={styles.ufSigla}>
                      <Text style={styles.ufSiglaText}>{item.sigla}</Text>
                    </View>
                    <Text style={styles.optionText}>{item.nome}</Text>
                    <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>Nenhum estado encontrado</Text>
                }
                keyboardShouldPersistTaps="handled"
              />
            ) : (
              <FlatList
                data={municipiosFiltrados}
                keyExtractor={(m) => String(m.id)}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.option, item.id === value?.codigoIbge && styles.optionActive]}
                    onPress={() => selectMunicipio(item)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[styles.optionText, item.id === value?.codigoIbge && styles.optionTextActive]}
                      numberOfLines={1}
                    >
                      {item.nome}
                    </Text>
                    {item.id === value?.codigoIbge && (
                      <Ionicons name="checkmark" size={18} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>Nenhum município encontrado</Text>
                }
                keyboardShouldPersistTaps="handled"
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 8 },
  label: {
    fontSize: 12, fontWeight: '600', color: COLORS.textSecondary,
    marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  selector: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.background, borderRadius: RADIUS.sm,
    paddingHorizontal: 12, paddingVertical: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  selectorText: { fontSize: 15, color: COLORS.text, flex: 1, marginRight: 8 },
  placeholder: { color: COLORS.textSecondary },

  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, flex: 1, textAlign: 'center' },

  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    margin: 12, backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm, paddingHorizontal: 10, paddingVertical: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },

  clearOption: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
  },
  optionActive: { backgroundColor: COLORS.primary + '10' },
  optionText: { fontSize: 15, color: COLORS.text, flex: 1 },
  optionTextActive: { color: COLORS.primary, fontWeight: '600' },

  ufSigla: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  ufSiglaText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },

  emptyText: {
    textAlign: 'center', padding: 32,
    fontSize: 14, color: COLORS.textSecondary,
  },
});
