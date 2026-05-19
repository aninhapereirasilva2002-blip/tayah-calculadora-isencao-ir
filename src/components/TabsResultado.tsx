"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import CheckIcon from "@/components/icons/Check";
import {
  ANOS_PROSPECTIVOS,
  ANOS_RETROATIVOS,
  formatBRL,
  type RestituicaoEstimada,
} from "@/lib/calculo-isencao-ir";

interface Props {
  calculo: RestituicaoEstimada;
}

type Tab = "projecao" | "memoria";

const ANO_ATUAL = 2026;

type TipoLinha = "restituicao" | "atual" | "economia";

interface LinhaProjecao {
  ano: number;
  label: string;
  irPago: number;
  irComIsencao: 0;
  valorBeneficio: number;
  tipo: TipoLinha;
}

function gerarLinhas(calculo: RestituicaoEstimada): LinhaProjecao[] {
  const linhas: LinhaProjecao[] = [];

  for (let i = ANOS_RETROATIVOS; i >= 1; i--) {
    const ano = ANO_ATUAL - i;
    linhas.push({
      ano,
      label: `${ano}`,
      irPago: calculo.irAnualAtual,
      irComIsencao: 0,
      valorBeneficio: calculo.irAnualAtual,
      tipo: "restituicao",
    });
  }

  linhas.push({
    ano: ANO_ATUAL,
    label: `${ANO_ATUAL} (ano atual)`,
    irPago: calculo.irAnualAtual,
    irComIsencao: 0,
    valorBeneficio: 0,
    tipo: "atual",
  });

  for (let i = 1; i <= ANOS_PROSPECTIVOS; i++) {
    const ano = ANO_ATUAL + i;
    linhas.push({
      ano,
      label: `${ano}`,
      irPago: calculo.irAnualAtual,
      irComIsencao: 0,
      valorBeneficio: calculo.irAnualAtual,
      tipo: "economia",
    });
  }

  return linhas;
}

const TIPO_LABEL: Record<TipoLinha, string> = {
  restituicao: "Restituição",
  atual: "Em curso",
  economia: "Economia futura",
};

const TIPO_COR: Record<TipoLinha, string> = {
  restituicao: "text-tayah-green",
  atual: "text-tayah-text-muted",
  economia: "text-tayah-red",
};

export default function TabsResultado({ calculo }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("projecao");

  return (
    <section className="overflow-hidden rounded-2xl bg-tayah-white shadow-tayah-card">
      <div className="flex">
        <TabButton
          label="📊 Projeção Ano a Ano"
          active={activeTab === "projecao"}
          onClick={() => setActiveTab("projecao")}
        />
        <TabButton
          label="🧮 Memória de Cálculo"
          active={activeTab === "memoria"}
          onClick={() => setActiveTab("memoria")}
        />
      </div>

      <div className="p-5 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === "projecao" ? (
            <motion.div
              key="projecao"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ProjecaoContent calculo={calculo} />
            </motion.div>
          ) : (
            <motion.div
              key="memoria"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <MemoriaContent calculo={calculo} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex-1 border-b-[3px] px-3 py-4 font-sans text-xs transition-colors md:text-sm ${
        active
          ? "border-tayah-red bg-tayah-white font-semibold text-tayah-text-strong"
          : "border-transparent bg-tayah-cream text-tayah-text-muted hover:bg-tayah-cream-deep"
      }`}
    >
      {label}
    </button>
  );
}

function ProjecaoContent({ calculo }: { calculo: RestituicaoEstimada }) {
  const linhas = gerarLinhas(calculo);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl text-tayah-text-strong">
            Projeção Ano a Ano
          </h3>
          <p className="mt-1 font-sans text-[13px] text-tayah-text-muted">
            5 anos retroativos + ano atual + 5 anos futuros (renda constante)
          </p>
        </div>
        <span className="inline-flex items-center rounded-md bg-tayah-red px-3.5 py-2 font-sans text-[11px] font-bold uppercase tracking-wider text-tayah-white">
          Total potencial: {formatBRL(calculo.totalPotencial10Anos)}
        </span>
      </div>

      <p className="mb-2 font-sans text-[11px] italic text-tayah-text-muted md:hidden">
        Deslize horizontalmente para ver toda a tabela →
      </p>

      <div className="overflow-x-auto rounded-lg border border-tayah-border-soft">
        <table className="w-full min-w-[760px] border-collapse text-left font-sans text-[13px]">
          <thead>
            <tr style={{ backgroundColor: "#8A2A2B" }}>
              <Th>Ano</Th>
              <Th align="right">IR Pago / Projetado</Th>
              <Th align="right">IR com Isenção</Th>
              <Th align="right">Valor a Receber / Economizar</Th>
              <Th align="center">Tipo</Th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l, i) => (
              <tr
                key={l.ano}
                className="border-t border-tayah-border-soft"
                style={{
                  backgroundColor:
                    l.tipo === "atual"
                      ? "#C8E6E0"
                      : i % 2 === 0
                        ? "#FFFFFF"
                        : "#E8F2EF",
                }}
              >
                <td className="px-3.5 py-3.5 font-semibold text-tayah-text-strong">
                  {l.label}
                </td>
                <td className="px-3.5 py-3.5 text-right font-mono text-tayah-text-strong">
                  {formatBRL(l.irPago)}
                </td>
                <td className="px-3.5 py-3.5 text-right font-mono text-tayah-green">
                  {formatBRL(l.irComIsencao)}
                </td>
                <td
                  className={`px-3.5 py-3.5 text-right font-mono font-bold ${
                    l.tipo === "atual" ? "text-tayah-text-muted" : "text-tayah-red"
                  }`}
                >
                  {l.tipo === "atual" ? "—" : formatBRL(l.valorBeneficio)}
                </td>
                <td className="px-3.5 py-3.5">
                  <div className="flex justify-center">
                    <span
                      className={`inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold ${TIPO_COR[l.tipo]}`}
                    >
                      {l.tipo !== "atual" && (
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-tayah-green">
                          <CheckIcon className="h-2.5 w-2.5 text-tayah-white" />
                        </span>
                      )}
                      {TIPO_LABEL[l.tipo]}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            <tr
              className="border-t border-tayah-border-soft"
              style={{ backgroundColor: "#C8E6E0" }}
            >
              <td
                colSpan={3}
                className="px-3.5 py-4 text-right font-bold uppercase tracking-widest text-[11px] text-tayah-red"
              >
                Restituição (5 anos) + Economia futura (5 anos) →
              </td>
              <td className="px-3.5 py-4 text-right font-mono font-bold text-tayah-red">
                {formatBRL(calculo.totalPotencial10Anos)}
              </td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>

      <p className="mt-3 font-sans text-xs italic text-tayah-text-muted">
        Projeção considera renda constante e tabela progressiva 2026. Valores
        não incluem correção monetária pela Selic nem juros de mora.
      </p>
    </div>
  );
}

function Th({
  children,
  align,
}: {
  children: React.ReactNode;
  align?: "left" | "right" | "center";
}) {
  const alignClass =
    align === "right"
      ? "text-right"
      : align === "center"
        ? "text-center"
        : "text-left";
  return (
    <th
      className={`px-3.5 py-3 font-semibold uppercase tracking-wider text-[11px] text-tayah-white ${alignClass}`}
    >
      {children}
    </th>
  );
}

function MemoriaContent({ calculo }: { calculo: RestituicaoEstimada }) {
  const c = calculo;

  return (
    <div className="space-y-4">
      <PassoCard titulo="Passo 1 — Identificação da renda base">
        {`Renda mensal estimada:   ${formatBRL(c.rendaMensal)}
Renda anual estimada:    ${formatBRL(c.rendaAnual)}

(Ponto médio da faixa de proventos selecionada no Passo 5.)
Considerados apenas aposentadoria/reforma/pensão — não inclui
outros rendimentos (aluguéis, dividendos etc.).`}
      </PassoCard>

      <PassoCard titulo="Passo 2 — Cálculo do IR atual (sem isenção)">
        {`Aplicação da tabela progressiva IRPF 2026 (mensal):
  Até R$ 2.428,80          → isento
  R$ 2.428,81 a 2.826,65   → 7,5%  − R$ 182,16
  R$ 2.826,66 a 3.751,05   → 15%   − R$ 394,16
  R$ 3.751,06 a 4.664,68   → 22,5% − R$ 675,49
  Acima de R$ 4.664,68     → 27,5% − R$ 908,73

Renda mensal:           ${formatBRL(c.rendaMensal)}
IR mensal devido:       ${formatBRL(c.irMensalAtual)}
IR anual devido:        ${formatBRL(c.irAnualAtual)}

Alíquota efetiva atual: ${c.aliquotaEfetivaAtual.toFixed(2)}% da renda bruta`}
      </PassoCard>

      <PassoCard titulo="Passo 3 — Cálculo COM isenção (Lei 7.713/88, art. 6º, XIV)">
        {`Aposentados, reformados e pensionistas com doença grave
listada em lei são isentos de IR sobre os proventos:

IR mensal com isenção:  R$ 0,00
IR anual com isenção:   R$ 0,00

Fundamento: Lei 7.713/1988, art. 6º, XIV.
Doenças cobertas: cardiopatia grave, esclerose múltipla,
neoplasia maligna, cegueira, hanseníase, paralisia, tuberculose,
alienação mental, Parkinson, espondiloartrose anquilosante,
nefropatia, hepatopatia, Paget, radiação, AIDS, fibrose cística.`}
      </PassoCard>

      <PassoCard titulo="Passo 4 — Restituição retroativa (5 anos) + economia futura (5 anos)">
        {`RESTITUIÇÃO RETROATIVA (art. 168, I, CTN — prescrição 5 anos):
  IR mensal × 60 meses
  = ${formatBRL(c.irMensalAtual)} × 60
  = ${formatBRL(c.restituicao5AnosPassados)}

ECONOMIA ANUAL FUTURA:
  IR mensal × 12 meses
  = ${formatBRL(c.irMensalAtual)} × 12
  = ${formatBRL(c.economiaAnualFutura)}

ECONOMIA 5 ANOS FUTUROS:
  IR mensal × 60 meses
  = ${formatBRL(c.irMensalAtual)} × 60
  = ${formatBRL(c.economia5AnosFuturos)}

TOTAL POTENCIAL (10 anos):
  Restituição + Economia futura
  = ${formatBRL(c.restituicao5AnosPassados)} + ${formatBRL(c.economia5AnosFuturos)}
  = ${formatBRL(c.totalPotencial10Anos)}

Renda bruta poupada por ano: ${c.percentualRendaEconomizada.toFixed(2)}%`}
      </PassoCard>

      <p className="mt-2 font-sans text-[12px] italic leading-relaxed text-tayah-text-muted">
        <strong className="not-italic">Nota técnica:</strong> Cálculos não
        consideram: (i) correção monetária pela Selic e juros de mora sobre
        valores retroativos; (ii) eventual dedução de dependentes ou desconto
        simplificado (R$ 564,80/mês); (iii) outros rendimentos da pessoa
        (aluguéis, dividendos, salário), que <strong className="not-italic">não
        </strong> são abrangidos pela isenção do art. 6º, XIV. A isenção atinge
        somente os proventos de aposentadoria, reforma ou pensão.
      </p>
    </div>
  );
}

function PassoCard({
  titulo,
  children,
}: {
  titulo: string;
  children: string;
}) {
  return (
    <div className="rounded-lg border-l-4 border-tayah-red bg-tayah-white p-6 shadow-tayah-card-sm">
      <h4 className="font-serif text-xl font-medium text-tayah-text-strong">
        {titulo}
      </h4>
      <div
        className="mt-4 overflow-x-auto rounded-md p-4"
        style={{ backgroundColor: "#F0F7F5" }}
      >
        <pre className="whitespace-pre font-mono text-[12px] leading-relaxed text-tayah-text-strong md:text-[13px]">
          {children}
        </pre>
      </div>
    </div>
  );
}
