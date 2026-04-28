// Tokens baseados no Padrão Digital de Governo (GovBR-DS)
export const COLORS = {
  primary: '#1351B4',       // Azul Gov BR (Blue Warm Vivid 70)
  primaryLight: '#2670E8',  // Azul interativo hover
  primaryDark: '#0C326F',   // Azul escuro (Blue Warm Vivid 80)
  primaryDarker: '#071D41', // Azul mais escuro (Blue Warm Vivid 90)
  secondary: '#FFCD07',     // Amarelo GovBR (Yellow Vivid 20)
  background: '#F8F8F8',    // Cinza fundo (Gray Cool 2)
  surface: '#FFFFFF',       // Superfície branca
  text: '#1B1B1B',          // Texto principal (Gray Cool 90)
  textSecondary: '#636363', // Texto secundário (Gray Cool 60)
  textDisabled: '#9E9D9D',  // Texto desabilitado
  border: '#C4C4C4',        // Borda padrão
  error: '#E52207',         // Vermelho erro (Red Warm Vivid 50)
  success: '#168821',       // Verde sucesso (Green Warm Vivid 50)
  warning: '#FFCD07',       // Amarelo aviso
  info: '#155BCB',          // Azul informação

  // Status de projetos
  planejamento: '#636363',
  execucao: '#155BCB',
  concluido: '#168821',
  suspenso: '#FFCD07',
  cancelado: '#E52207',
};

export const FONTS = {
  regular: { fontWeight: '400' as const },
  medium: { fontWeight: '500' as const },
  semibold: { fontWeight: '600' as const },
  bold: { fontWeight: '700' as const },
};

export const RADIUS = {
  sm: 4,
  md: 8,
  lg: 16,
  xl: 24,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
};

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    planejamento: COLORS.planejamento,
    execucao: COLORS.execucao,
    em_execucao: COLORS.execucao,
    concluido: COLORS.concluido,
    suspenso: COLORS.suspenso,
    cancelado: COLORS.cancelado,
    ativo: COLORS.success,
    inativo: COLORS.error,
    aberto: COLORS.warning,
    em_atendimento: COLORS.info,
    encerrado: COLORS.success,
  };
  return map[status?.toLowerCase()] ?? COLORS.textSecondary;
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    planejamento: 'Planejamento',
    execucao: 'Em Execução',
    em_execucao: 'Em Execução',
    concluido: 'Concluído',
    suspenso: 'Suspenso',
    cancelado: 'Cancelado',
    aberto: 'Aberto',
    em_atendimento: 'Em Atendimento',
    encerrado: 'Encerrado',
  };
  return map[status?.toLowerCase()] ?? status;
}
