const ptBR = new Intl.NumberFormat('pt-BR');
const brl  = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function fNum(n: number | null | undefined): string {
  if (!n) return '0';
  if (n >= 1_000_000) return `${ptBR.format(Math.round(n / 1_000_000))} M`;
  if (n >= 1_000)     return `${ptBR.format(Math.round(n / 1_000))} mil`;
  return ptBR.format(Math.round(n));
}

export function fBRL(n: number | null | undefined): string {
  if (!n) return 'R$ 0';
  return brl.format(n);
}

export function fVol(n: number | null | undefined, unit = 'ton'): string {
  if (!n) return `0 ${unit}`;
  return `${ptBR.format(+n.toFixed(1))} ${unit}`;
}
