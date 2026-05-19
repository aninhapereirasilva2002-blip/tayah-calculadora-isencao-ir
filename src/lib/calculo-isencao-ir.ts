// ============================================================================
// CÁLCULO DA ISENÇÃO DE IR — Lei 7.713/1988, art. 6º, XIV / Súmula 598/STJ
// Tabela progressiva IRPF 2026 (mensal)
// ============================================================================

export interface FaixaIR {
  limiteInferior: number;
  limiteSuperior: number;
  aliquota: number;
  parcelaDeduzir: number;
}

export const TABELA_IR_2026: FaixaIR[] = [
  {
    limiteInferior: 0,
    limiteSuperior: 2_428.8,
    aliquota: 0,
    parcelaDeduzir: 0,
  },
  {
    limiteInferior: 2_428.81,
    limiteSuperior: 2_826.65,
    aliquota: 0.075,
    parcelaDeduzir: 182.16,
  },
  {
    limiteInferior: 2_826.66,
    limiteSuperior: 3_751.05,
    aliquota: 0.15,
    parcelaDeduzir: 394.16,
  },
  {
    limiteInferior: 3_751.06,
    limiteSuperior: 4_664.68,
    aliquota: 0.225,
    parcelaDeduzir: 675.49,
  },
  {
    limiteInferior: 4_664.69,
    limiteSuperior: Number.POSITIVE_INFINITY,
    aliquota: 0.275,
    parcelaDeduzir: 908.73,
  },
];

export const DESCONTO_SIMPLIFICADO_MENSAL = 564.8;
export const ANOS_RETROATIVOS = 5; // art. 168, I, CTN
export const ANOS_PROSPECTIVOS = 5;

export interface OpcoesCalculoIR {
  // Por padrão, zero deduções (cenário mais simples e neutro)
  usarDescontoSimplificado?: boolean;
  dependentes?: number;
}

const DEDUCAO_POR_DEPENDENTE = 189.59;

function selecionarFaixa(base: number): FaixaIR {
  for (const faixa of TABELA_IR_2026) {
    if (base >= faixa.limiteInferior && base <= faixa.limiteSuperior) {
      return faixa;
    }
  }
  return TABELA_IR_2026[0];
}

export function calcularIRMensal(
  rendaBruta: number,
  opcoes: OpcoesCalculoIR = {}
): number {
  const dependentes = opcoes.dependentes ?? 0;
  const usarSimplificado = opcoes.usarDescontoSimplificado ?? false;

  const deducao = usarSimplificado
    ? DESCONTO_SIMPLIFICADO_MENSAL
    : dependentes * DEDUCAO_POR_DEPENDENTE;

  const base = Math.max(0, rendaBruta - deducao);
  const faixa = selecionarFaixa(base);
  const ir = base * faixa.aliquota - faixa.parcelaDeduzir;
  return Math.max(0, ir);
}

export interface RestituicaoEstimada {
  rendaMensal: number;
  rendaAnual: number;

  irMensalAtual: number;
  irAnualAtual: number;
  irMensalComIsencao: 0;
  irAnualComIsencao: 0;

  restituicao5AnosPassados: number;
  economiaAnualFutura: number;
  economia5AnosFuturos: number;
  totalPotencial10Anos: number;

  percentualRendaEconomizada: number;
  aliquotaEfetivaAtual: number;
}

export function calcularRestituicaoEstimada(
  rendaMensal: number,
  opcoes: OpcoesCalculoIR = {}
): RestituicaoEstimada {
  const irMensalAtual = calcularIRMensal(rendaMensal, opcoes);
  const irAnualAtual = irMensalAtual * 12;
  const rendaAnual = rendaMensal * 12;

  const restituicao5AnosPassados = irMensalAtual * 12 * ANOS_RETROATIVOS;
  const economiaAnualFutura = irAnualAtual;
  const economia5AnosFuturos = economiaAnualFutura * ANOS_PROSPECTIVOS;
  const totalPotencial10Anos = restituicao5AnosPassados + economia5AnosFuturos;

  const aliquotaEfetivaAtual =
    rendaMensal > 0 ? (irMensalAtual / rendaMensal) * 100 : 0;
  const percentualRendaEconomizada =
    rendaAnual > 0 ? (economiaAnualFutura / rendaAnual) * 100 : 0;

  return {
    rendaMensal,
    rendaAnual,
    irMensalAtual,
    irAnualAtual,
    irMensalComIsencao: 0,
    irAnualComIsencao: 0,
    restituicao5AnosPassados,
    economiaAnualFutura,
    economia5AnosFuturos,
    totalPotencial10Anos,
    percentualRendaEconomizada,
    aliquotaEfetivaAtual,
  };
}

export const formatBRL = (v: number): string =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
