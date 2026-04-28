-- ============================================================
-- Adiciona dados do Censo 2022 à tabela municipios
-- Execute no Supabase SQL Editor antes de rodar sync-censo-ibge.js
-- ============================================================

ALTER TABLE public.municipios
  ADD COLUMN IF NOT EXISTS populacao    bigint,
  ADD COLUMN IF NOT EXISTS area_km2     numeric(10, 2),
  ADD COLUMN IF NOT EXISTS num_familias bigint,
  ADD COLUMN IF NOT EXISTS renda_media  numeric(10, 2);

COMMENT ON COLUMN public.municipios.populacao    IS 'População residente — Censo Demográfico 2022 (IBGE)';
COMMENT ON COLUMN public.municipios.area_km2     IS 'Área territorial em km² (IBGE)';
COMMENT ON COLUMN public.municipios.num_familias IS 'Famílias residentes em domicílios particulares — Censo 2022 (IBGE SIDRA T10175)';
COMMENT ON COLUMN public.municipios.renda_media  IS 'Rendimento nominal médio mensal das pessoas de 14+ anos — Censo 2022 (IBGE SIDRA T10299)';
