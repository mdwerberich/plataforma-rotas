import geopandas as gpd
import json, os

# cd_ibge dos municípios sede dos polos (extraídos do SQL Server)
IBGE_POLOS = [
    '1500602', '4301602', '2201739', '5300108', '1501808', '3201209',
    '2402006', '4303608', '2504009', '1502400', '2103208', '2304103',
    '2304202', '2203453', '2605707', '4308508', '5208707', '1503309',
    '2913606', '2914604', '2405108', '5211800', '2507507', '2918407',
    '1302603', '2920403', '2509701', '3143302', '2408003', '2706307',
    '1505536', '2611101', '2208007', '2924652', '2311405', '2611606',
    '4318309', '5220108', '2313302', '2931350', '3168606', '4321808',
    '2932903',
]

zip_path = 'C:/Users/rwerb/Desktop/rotas/plataforma/BR_Municipios_2023.zip'
out_path = 'C:/Users/rwerb/Desktop/rotas/plataforma/municipios_polos.geojson'

print('Lendo shapefile...')
gdf = gpd.read_file(f'zip://{zip_path}')
print(f'Total municípios: {len(gdf)}')
print(f'Colunas: {list(gdf.columns)}')

# Filtrar pelos municípios dos polos
col_ibge = next((c for c in gdf.columns if 'ibge' in c.lower() or 'cd_mun' in c.lower()), None)
print(f'Coluna IBGE: {col_ibge}')

gdf_filtrado = gdf[gdf[col_ibge].isin(IBGE_POLOS)].copy()
print(f'Municípios filtrados: {len(gdf_filtrado)}')

# Reprojetar para WGS84 (lat/lon)
gdf_filtrado = gdf_filtrado.to_crs(epsg=4326)

# Simplificar polígonos (tolerância em graus ~500m)
gdf_filtrado['geometry'] = gdf_filtrado['geometry'].simplify(0.005, preserve_topology=True)

# Exportar como GeoJSON
gdf_filtrado.to_file(out_path, driver='GeoJSON')
print(f'Salvo em: {out_path}')
print(f'Tamanho: {os.path.getsize(out_path) // 1024} KB')
