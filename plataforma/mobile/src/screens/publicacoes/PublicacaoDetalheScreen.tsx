import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { COLORS } from '../../utils/theme';
import GlassCard from '../../components/GlassCard';

function limparTexto(texto: string): string {
  return texto
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&aacute;/g, 'á').replace(/&acirc;/g, 'â').replace(/&agrave;/g, 'à')
    .replace(/&atilde;/g, 'ã').replace(/&auml;/g, 'ä')
    .replace(/&eacute;/g, 'é').replace(/&ecirc;/g, 'ê').replace(/&egrave;/g, 'è')
    .replace(/&iacute;/g, 'í').replace(/&icirc;/g, 'î')
    .replace(/&oacute;/g, 'ó').replace(/&ocirc;/g, 'ô').replace(/&otilde;/g, 'õ')
    .replace(/&uacute;/g, 'ú').replace(/&ucirc;/g, 'û')
    .replace(/&ccedil;/g, 'ç')
    .replace(/&Aacute;/g, 'Á').replace(/&Acirc;/g, 'Â').replace(/&Atilde;/g, 'Ã')
    .replace(/&Eacute;/g, 'É').replace(/&Ecirc;/g, 'Ê')
    .replace(/&Iacute;/g, 'Í').replace(/&Icirc;/g, 'Î')
    .replace(/&Oacute;/g, 'Ó').replace(/&Ocirc;/g, 'Ô').replace(/&Otilde;/g, 'Õ')
    .replace(/&Uacute;/g, 'Ú').replace(/&Ucirc;/g, 'Û')
    .replace(/&Ccedil;/g, 'Ç')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&rsquo;/g, "'").replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"').replace(/&ldquo;/g, '"')
    .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&hellip;/g, '…')
    .replace(/&\w+;/g, '')
    .replace(/\s+/g, ' ').trim();
}

const TIPO_CORES: Record<string, string> = {
  noticia: COLORS.primary,
  publicacao: COLORS.info,
  aviso: '#EA580C',
  evento: '#7C3AED',
};

export default function PublicacaoDetalheScreen({ route }: any) {
  const { id } = route.params;
  const [pub, setPub] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('publicacoes').select('*').eq('id', id).single();
      setPub(data);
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

  if (!pub) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Publicação não encontrada.</Text>
      </View>
    );
  }

  const tipoCor = TIPO_CORES[pub.tipo] ?? COLORS.primary;
  const dataStr = pub.published_at ?? pub.created_at;
  const dataFormatada = dataStr
    ? new Date(dataStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
    : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* ── HERO ── */}
      <View style={[styles.hero, { backgroundColor: tipoCor }]}>
        <View style={styles.heroBadge}>
          <Ionicons name="newspaper" size={13} color="#fff" />
          <Text style={styles.heroBadgeText}>{pub.tipo?.toUpperCase() ?? 'NOTÍCIA'}</Text>
        </View>
        <Text style={styles.heroTitle}>{pub.titulo}</Text>
        {dataFormatada && (
          <View style={styles.heroMeta}>
            <Ionicons name="calendar-outline" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroMetaText}>{dataFormatada}</Text>
          </View>
        )}
        {pub.autor && (
          <View style={styles.heroMeta}>
            <Ionicons name="person-outline" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.heroMetaText}>Por {pub.autor}</Text>
          </View>
        )}
      </View>

      {/* ── IMAGEM ── */}
      {pub.imagem_url ? (
        <Image source={{ uri: pub.imagem_url }} style={styles.imagem} resizeMode="cover" />
      ) : null}

      {/* ── CONTEÚDO ── */}
      <GlassCard>
        <Text style={styles.conteudo}>{limparTexto(pub.conteudo)}</Text>
      </GlassCard>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: 12, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 15, color: COLORS.textSecondary },

  hero: { padding: 24, paddingTop: 28, gap: 10 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20,
  },
  heroBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff', letterSpacing: 1 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#fff', lineHeight: 28 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroMetaText: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },

  imagem: { width: '100%', height: 220 },
  conteudo: { fontSize: 15, color: COLORS.text, lineHeight: 26 },
});
