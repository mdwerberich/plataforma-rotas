import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/theme';
import { supabase } from '../../lib/supabase';

import GEOJSON from '../../assets/municipios_polos.json';

const IBGE_TO_ROTA: Record<string, number> = {
  '1503309': 1, '1502400': 1, '1501808': 1,
  '2504009': 2, '2931350': 2, '2932903': 2, '1302603': 2, '2611606': 2,
  '1500602': 3, '2913606': 3,
  '2914604': 4, '2924652': 4, '2918407': 4, '2920403': 4, '2313302': 4,
  '2103208': 4, '3168606': 4, '2509701': 4, '2611101': 4, '2605707': 4,
  '2203453': 4, '4301602': 4, '2201739': 4, '2408003': 4,
  '5300108': 5, '2507507': 5,
  '2304202': 6, '2706307': 6, '5211800': 6, '5208707': 6,
  '5220108': 7, '5003702': 7, '4321808': 7, '4308508': 7,
  '2311405': 7, '2402006': 7,
  '3143302': 12, '2405108': 12, '4318309': 12, '4303608': 12,
  '2208007': 12, '2304103': 12, '1505536': 12, '3201209': 12,
};

const IBGE_EXTRA: Record<string, number[]> = {
  '2611606': [2, 9],
  '2507507': [5, 9],
  '5300108': [5, 6, 9],
  '2611101': [4, 9],
  '2914604': [4, 12],
};

const ROTA_CORES: Record<number, string> = {
  1: '#16a34a', 2: '#0891b2', 3: '#92400e', 4: '#dc2626',
  5: '#059669', 6: '#ea580c', 7: '#2563eb', 8: '#0e7490',
  9: '#7c3aed', 12: '#ca8a04', 30: '#db2777',
};

const ROTA_NOMES: Record<number, string> = {
  1: 'Açaí', 2: 'Biodiversidade', 3: 'Cacau', 4: 'Cordeiro',
  5: 'Ec. Circular', 6: 'Fruticultura', 7: 'Leite', 8: 'Pescado',
  9: 'TIC', 12: 'Mel', 30: 'Moda',
};

const UF_SIGLA: Record<string, string> = {
  '11':'RO','12':'AC','13':'AM','14':'RR','15':'PA','16':'AP','17':'TO',
  '21':'MA','22':'PI','23':'CE','24':'RN','25':'PB','26':'PE','27':'AL','28':'SE','29':'BA',
  '31':'MG','32':'ES','33':'RJ','35':'SP',
  '41':'PR','42':'SC','43':'RS',
  '50':'MS','51':'MT','52':'GO','53':'DF',
};

const rotas = [1, 2, 3, 4, 5, 6, 7, 9, 12];

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function buildGeoJsonForRota(rotaSel: number | null, polosByIbge: Record<string, any>) {
  const features = (GEOJSON as any).features.filter((f: any) => {
    const cd = f.properties.cd_ibge;
    const rotaIds = IBGE_EXTRA[cd] ?? [IBGE_TO_ROTA[cd]];
    if (!rotaIds[0]) return false;
    if (rotaSel) return rotaIds.includes(rotaSel);
    return true;
  }).map((f: any) => {
    const cd = f.properties.cd_ibge;
    const rotaIds = IBGE_EXTRA[cd] ?? [IBGE_TO_ROTA[cd]];
    const idRota = rotaSel ?? rotaIds[0];
    const cor = ROTA_CORES[idRota] ?? COLORS.primary;
    const polo = polosByIbge[cd] ?? null;
    const ufSigla = UF_SIGLA[String(f.properties.uf)] ?? f.properties.uf ?? '';

    return {
      ...f,
      properties: {
        ...f.properties,
        _cor: cor,
        _ufSigla: ufSigla,
        _rotaNome: polo?.rotas?.nome ?? ROTA_NOMES[idRota] ?? 'Desconhecida',
        _poloNome: polo?.nome ?? null,
        _score: polo?.score ?? null,
        _dtFundacao: polo?.dt_fundacao ? formatDate(polo.dt_fundacao) : null,
      },
    };
  });
  return JSON.stringify({ type: 'FeatureCollection', features });
}

function buildHtml(geojsonStr: string) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
html,body,#map { width:100%; height:100%; }
.pop { font-family: -apple-system, sans-serif; min-width: 180px; }
.pop-mun { font-size:13px; font-weight:500; color:#555; margin-bottom:4px; }
.pop-stars { font-size:8px; color:#555; margin-bottom:3px; }
.pop-divider { border:none; border-top:1px solid #eee; margin:8px 0; }
.pop-polo { font-size:13px; font-weight:600; color:#222; margin-bottom:3px; }
.pop-rota { font-size:12px; color:#555; margin-bottom:6px; }
.pop-stars { font-size:16px; letter-spacing:2px; margin-bottom:4px; }
.pop-date { font-size:8px; color:#888; }
.leaflet-popup-content-wrapper { background: rgba(255,255,255,0.55) !important; backdrop-filter: blur(6px); box-shadow: 0 2px 12px rgba(0,0,0,0.25) !important; }
.leaflet-popup-tip { background: rgba(255,255,255,0.55) !important; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var map = L.map('map', { zoomControl:false, attributionControl:false })
  .setView([-12,-48], 4);

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  maxZoom:18,
}).addTo(map);

fetch('https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo+json&resolucao=5')
  .then(function(r){ return r.json(); })
  .then(function(data){
    L.geoJSON(data, { style:{ color:'rgba(255,255,255,0.7)', weight:2, fill:false } }).addTo(map);
  }).catch(function(){});

var geojson = ${geojsonStr};
var layer = null;

function stars(score) {
  if (score === null || score === undefined) return '';
  var s = '';
  for (var i = 1; i <= 3; i++) s += i <= score ? '★' : '☆';
  return s;
}
function scoreLabel(score) {
  if (score === 0) return 'Inicial';
  if (score === 1) return 'Em desenvolvimento';
  if (score === 2) return 'Consolidado';
  if (score === 3) return 'Referência';
  return '';
}

function renderGeoJSON(data) {
  if (layer) map.removeLayer(layer);
  layer = L.geoJSON(data, {
    style: function(feature) {
      var cor = feature.properties._cor || '#3b82f6';
      return { color:cor, weight:1.5, fillColor:cor, fillOpacity:0.35 };
    },
    onEachFeature: function(feature, lyr) {
      var p = feature.properties;
      var munNome = p.nome || p.NM_MUN || '—';
      var uf = p._ufSigla || '';
      var polo = p._poloNome || '';
      var rota = p._rotaNome || '';
      var sc = stars(p._score);
      var dt = p._dtFundacao || '';

      var sl = p._score !== null && p._score !== undefined ? scoreLabel(p._score) : '';
      var html = '<div class="pop">';

      if (polo) {
        html += '<div class="pop-polo">' + polo + '</div>' +
          '<div class="pop-rota">' + rota + '</div>' +
          '<hr class="pop-divider"/>';
      }

      html += '<div class="pop-mun">' + munNome + (uf ? '/' + uf : '') + '</div>';
      if (sc) html += '<div class="pop-stars"><span style="color:#7a5c1e;font-size:13px">' + sc + '</span>' + (sl ? '<span style="font-size:8px;color:#7a5c1e;margin-left:4px">/ ' + sl + '</span>' : '') + '</div>';
      if (dt) html += '<div class="pop-date">Fundado em ' + dt + '</div>';
      html += '</div>';

      lyr.bindPopup(html, { maxWidth:240 });
      lyr.on('mouseover', function(){ lyr.setStyle({ fillOpacity:0.6, weight:2.5 }); });
      lyr.on('mouseout',  function(){ lyr.setStyle({ fillOpacity:0.35, weight:1.5 }); });
    },
  }).addTo(map);

  if (layer.getBounds && layer.getBounds().isValid()) {
    map.fitBounds(layer.getBounds(), { padding:[20,20] });
  }
}

renderGeoJSON(geojson);
</script>
</body>
</html>`;
}

export default function MapaScreen() {
  const insets = useSafeAreaInsets();
  const [rotaSel, setRotaSel] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [polosByIbge, setPolosByIbge] = useState<Record<string, any>>({});
  const webRef = useRef<WebView>(null);

  useEffect(() => {
    async function fetchPolos() {
      const { data: polos } = await supabase
        .from('polos')
        .select('id, nome, score, dt_fundacao, id_sede_municipio, rotas(nome)');
      if (!polos?.length) return;

      const munIds = polos.map((p: any) => p.id_sede_municipio).filter(Boolean);
      const { data: muns } = await supabase
        .from('municipios')
        .select('id, cd_ibge')
        .in('id', munIds);

      const munMap: Record<number, string> = {};
      (muns ?? []).forEach((m: any) => { if (m.cd_ibge) munMap[m.id] = String(m.cd_ibge); });

      const map: Record<string, any> = {};
      polos.forEach((p: any) => {
        const cd = munMap[p.id_sede_municipio];
        if (cd) map[cd] = p;
      });
      setPolosByIbge(map);
    }
    fetchPolos();
  }, []);

  const geojsonStr = buildGeoJsonForRota(rotaSel, polosByIbge);
  const html = buildHtml(geojsonStr);

  const visibleCount = (GEOJSON as any).features.filter((f: any) => {
    const cd = f.properties.cd_ibge;
    const rotaIds = IBGE_EXTRA[cd] ?? [IBGE_TO_ROTA[cd]];
    if (!rotaIds[0]) return false;
    if (rotaSel) return rotaIds.includes(rotaSel);
    return true;
  }).length;

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      <WebView
        ref={webRef}
        style={styles.map}
        source={{ html }}
        originWhitelist={['*']}
        onLoadEnd={() => setLoading(false)}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mixedContentMode="always"
      />

      <View style={[styles.filterBox, { top: insets.top + 20 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity
            style={[styles.chip, !rotaSel && styles.chipActive]}
            onPress={() => setRotaSel(null)}
          >
            <Text style={[styles.chipText, !rotaSel && styles.chipTextActive]}>Todas</Text>
          </TouchableOpacity>
          {rotas.map((id) => (
            <TouchableOpacity
              key={id}
              style={[styles.chip, rotaSel === id && { backgroundColor: ROTA_CORES[id], borderColor: ROTA_CORES[id] }]}
              onPress={() => setRotaSel(rotaSel === id ? null : id)}
            >
              <View style={[styles.chipDot, { backgroundColor: ROTA_CORES[id] }]} />
              <Text style={[styles.chipText, rotaSel === id && styles.chipTextActive]}>
                {ROTA_NOMES[id]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.badge}>
        <Ionicons name="location" size={14} color={COLORS.primary} />
        <Text style={styles.badgeText}>{visibleCount} municípios</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  filterBox: { position: 'absolute', left: 0, right: 0, zIndex: 5 },
  filterRow: { paddingHorizontal: 12, gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.55)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipDot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  chipTextActive: { color: '#fff' },
  badge: {
    position: 'absolute', bottom: 24, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.55)',
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, elevation: 4,
  },
  badgeText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
});
