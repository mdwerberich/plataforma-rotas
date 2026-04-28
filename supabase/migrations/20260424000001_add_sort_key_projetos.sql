-- Adiciona coluna sort_key (GENERATED ALWAYS) em projetos, caso não exista
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'projetos'
      AND column_name  = 'sort_key'
  ) THEN
    ALTER TABLE public.projetos
      ADD COLUMN sort_key text GENERATED ALWAYS AS (
        CASE status
          WHEN 'em_execucao'  THEN '1'
          WHEN 'planejamento' THEN '2'
          WHEN 'suspenso'     THEN '3'
          WHEN 'concluido'    THEN '4'
          WHEN 'cancelado'    THEN '5'
          ELSE '9'
        END || nome
      ) STORED;

    CREATE INDEX IF NOT EXISTS projetos_sort_key_idx ON public.projetos(sort_key);
  END IF;
END
$$;
