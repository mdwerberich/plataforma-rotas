import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, Modal, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { criarAtendimento } from '../../api/endpoints';
import { COLORS, RADIUS, SHADOWS } from '../../utils/theme';

const TIPOS = [
  { value: 'duvida', label: 'Dúvida' },
  { value: 'reclamacao', label: 'Reclamação' },
  { value: 'sugestao', label: 'Sugestão' },
  { value: 'solicitacao', label: 'Solicitação' },
  { value: 'elogio', label: 'Elogio' },
];

const CLASSIFICACOES = [
  { value: 'tecnico', label: 'Técnico' },
  { value: 'administrativo', label: 'Administrativo' },
  { value: 'comercial', label: 'Comercial' },
  { value: 'juridico', label: 'Jurídico' },
  { value: 'outro', label: 'Outro' },
];

function SelectField({
  label,
  value,
  placeholder,
  options,
  onSelect,
}: {
  label: string;
  value: string;
  placeholder: string;
  options: { value: string; label: string }[];
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={fieldStyles.wrapper}>
      <Text style={fieldStyles.label}>{label}</Text>
      <TouchableOpacity style={fieldStyles.selector} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <Text style={[fieldStyles.selectorText, !selected && fieldStyles.placeholder]}>
          {selected?.label ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={COLORS.textSecondary} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={fieldStyles.overlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={fieldStyles.modal}>
            <Text style={fieldStyles.modalTitle}>{label}</Text>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[fieldStyles.option, opt.value === value && fieldStyles.optionActive]}
                onPress={() => { onSelect(opt.value); setOpen(false); }}
              >
                <Text style={[fieldStyles.optionText, opt.value === value && fieldStyles.optionTextActive]}>
                  {opt.label}
                </Text>
                {opt.value === value && <Ionicons name="checkmark" size={18} color={COLORS.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

function PoloPickerField({
  value,
  onSelect,
}: {
  value: { id: number; nome: string } | null;
  onSelect: (polo: { id: number; nome: string } | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [polos, setPolos] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  async function buscarPolos(q: string) {
    setLoading(true);
    let query = supabase.from('polos').select('id, nome').eq('ativo', true).order('nome').limit(30);
    if (q) query = query.ilike('nome', `%${q}%`);
    const { data } = await query;
    setPolos(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    if (open) buscarPolos('');
  }, [open]);

  return (
    <View style={fieldStyles.wrapper}>
      <Text style={fieldStyles.label}>Polo (opcional)</Text>
      <TouchableOpacity style={fieldStyles.selector} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <Text style={[fieldStyles.selectorText, !value && fieldStyles.placeholder]}>
          {value?.nome ?? 'Selecionar polo...'}
        </Text>
        <Ionicons name="chevron-down" size={18} color={COLORS.textSecondary} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={fieldStyles.overlay}>
          <View style={[fieldStyles.modal, { maxHeight: '70%' }]}>
            <View style={fieldStyles.modalHeader}>
              <Text style={fieldStyles.modalTitle}>Selecionar Polo</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={fieldStyles.searchInput}>
              <Ionicons name="search" size={16} color={COLORS.textSecondary} />
              <TextInput
                style={fieldStyles.searchText}
                placeholder="Buscar polo..."
                placeholderTextColor={COLORS.textSecondary}
                value={search}
                onChangeText={(t) => { setSearch(t); buscarPolos(t); }}
                autoFocus
              />
            </View>
            {value && (
              <TouchableOpacity
                style={[fieldStyles.option, { borderBottomWidth: 1, borderColor: COLORS.border }]}
                onPress={() => { onSelect(null); setOpen(false); }}
              >
                <Text style={[fieldStyles.optionText, { color: COLORS.error }]}>Remover seleção</Text>
              </TouchableOpacity>
            )}
            {loading ? (
              <ActivityIndicator style={{ padding: 20 }} color={COLORS.primary} />
            ) : (
              <FlatList
                data={polos}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[fieldStyles.option, item.id === value?.id && fieldStyles.optionActive]}
                    onPress={() => { onSelect(item); setOpen(false); }}
                  >
                    <Text style={[fieldStyles.optionText, item.id === value?.id && fieldStyles.optionTextActive]}>
                      {item.nome}
                    </Text>
                    {item.id === value?.id && <Ionicons name="checkmark" size={18} color={COLORS.primary} />}
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={{ textAlign: 'center', padding: 20, color: COLORS.textSecondary }}>Nenhum polo encontrado</Text>
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function NovoAtendimentoScreen({ navigation }: any) {
  const [tipo, setTipo] = useState('');
  const [classificacao, setClassificacao] = useState('');
  const [descricao, setDescricao] = useState('');
  const [polo, setPolo] = useState<{ id: number; nome: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function salvar() {
    if (!descricao.trim()) {
      Alert.alert('Campo obrigatório', 'Por favor, descreva o atendimento.');
      return;
    }
    if (!tipo) {
      Alert.alert('Campo obrigatório', 'Selecione o tipo do atendimento.');
      return;
    }

    setSaving(true);
    try {
      await criarAtendimento({
        descricao: descricao.trim(),
        tipo: tipo as any,
        classificacao: classificacao as any || undefined,
        id_polo: polo?.id,
        status: 'aberto',
      });
      Alert.alert('Sucesso', 'Atendimento registrado com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Erro', err?.message ?? 'Erro ao salvar atendimento. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

      <View style={styles.card}>
        <SelectField
          label="Tipo *"
          value={tipo}
          placeholder="Selecionar tipo..."
          options={TIPOS}
          onSelect={setTipo}
        />

        <SelectField
          label="Classificação"
          value={classificacao}
          placeholder="Selecionar classificação..."
          options={CLASSIFICACOES}
          onSelect={setClassificacao}
        />

        <PoloPickerField value={polo} onSelect={setPolo} />

        <View style={fieldStyles.wrapper}>
          <Text style={fieldStyles.label}>Descrição *</Text>
          <TextInput
            style={[fieldStyles.selector, styles.textarea]}
            placeholder="Descreva o atendimento..."
            placeholderTextColor={COLORS.textSecondary}
            value={descricao}
            onChangeText={setDescricao}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.submitBtn, saving && { opacity: 0.6 }]}
        onPress={salvar}
        disabled={saving}
        activeOpacity={0.8}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.submitText}>Registrar Atendimento</Text>
          </>
        )}
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    padding: 16, gap: 4, ...SHADOWS.sm,
  },
  textarea: {
    height: 120,
    paddingTop: 10,
    alignItems: 'flex-start',
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...SHADOWS.md,
  },
  submitText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

const fieldStyles = StyleSheet.create({
  wrapper: { marginBottom: 8 },
  label: {
    fontSize: 12, fontWeight: '600', color: COLORS.textSecondary,
    marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  } as any,
  selectorText: { fontSize: 15, color: COLORS.text, flex: 1 },
  placeholder: { color: COLORS.textSecondary },
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', padding: 24,
  },
  modal: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, padding: 16, paddingBottom: 8 },
  option: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: COLORS.border,
  },
  optionActive: { backgroundColor: COLORS.primary + '10' },
  optionText: { fontSize: 15, color: COLORS.text },
  optionTextActive: { color: COLORS.primary, fontWeight: '600' },
  searchInput: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    margin: 12, backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm, paddingHorizontal: 10, paddingVertical: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchText: { flex: 1, fontSize: 15, color: COLORS.text },
});
