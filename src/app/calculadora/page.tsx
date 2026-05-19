"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ProgressBar from "@/components/ProgressBar";
import StepCard from "@/components/StepCard";
import {
  LABEL_DATA_DIAGNOSTICO,
  LABEL_DOCUMENTACAO,
  LABEL_DOENCA,
  LABEL_DUVIDA_IR,
  LABEL_FAIXA_RENDA,
  LABEL_PEDIDO_ADMINISTRATIVO,
  LABEL_SITUACAO_PREVIDENCIARIA,
  RESPOSTAS_ISENCAO_VAZIAS,
  STORAGE_KEY_ISENCAO,
  type DataDiagnostico,
  type DocumentacaoMedica,
  type DoencaGrave,
  type DuvidaPrincipalIR,
  type FaixaRenda,
  type PedidoAdministrativo,
  type RespostasIsencaoIR,
  type SituacaoPrevidenciaria,
} from "@/lib/types";

const TOTAL_PASSOS = 7;

const toOptions = <T extends string>(record: Record<T, string>) =>
  (Object.keys(record) as T[]).map((value) => ({
    value,
    label: record[value],
  }));

export default function CalculadoraPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [respostas, setRespostas] = useState<RespostasIsencaoIR>(
    RESPOSTAS_ISENCAO_VAZIAS
  );

  const podeAvancar = useMemo(() => {
    switch (step) {
      case 1:
        return respostas.situacaoPrevidenciaria !== null;
      case 2:
        return respostas.doencas.length > 0;
      case 3:
        return respostas.documentacao !== null;
      case 4:
        return respostas.dataDiagnostico !== null;
      case 5:
        return respostas.faixaRenda !== null;
      case 6:
        return respostas.pedidoAdministrativo !== null;
      case 7:
        return respostas.duvidaPrincipal !== null;
      default:
        return false;
    }
  }, [step, respostas]);

  const avancar = () => {
    if (!podeAvancar) return;
    if (step === TOTAL_PASSOS) {
      try {
        sessionStorage.setItem(STORAGE_KEY_ISENCAO, JSON.stringify(respostas));
      } catch {
        // sessionStorage indisponível — segue assim mesmo
      }
      router.push("/resultado");
      return;
    }
    setDirection(1);
    setStep((s) => s + 1);
  };

  const voltar = () => {
    if (step === 1) return;
    setDirection(-1);
    setStep((s) => s - 1);
  };

  const slideVariants = {
    enter: (dir: 1 | -1) => ({
      x: dir === 1 ? 60 : -60,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: 1 | -1) => ({
      x: dir === 1 ? -60 : 60,
      opacity: 0,
    }),
  };

  return (
    <main className="min-h-screen bg-tayah-cream">
      <div className="mx-auto w-full max-w-[720px] px-4 py-8 md:px-6 md:py-16">
        <div className="rounded-2xl bg-tayah-white p-6 shadow-tayah-card md:p-12">
          <ProgressBar current={step} total={TOTAL_PASSOS} />

          <div className="relative mt-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {step === 1 && (
                  <StepCard
                    question="Qual a sua situação atual?"
                    type="single"
                    options={toOptions(LABEL_SITUACAO_PREVIDENCIARIA)}
                    value={respostas.situacaoPrevidenciaria}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        situacaoPrevidenciaria: v as SituacaoPrevidenciaria,
                      }))
                    }
                  />
                )}

                {step === 2 && (
                  <StepCard
                    question="Você tem diagnóstico de alguma destas doenças?"
                    helper="Marque todas que se aplicam — algumas têm requisitos específicos."
                    type="multi"
                    options={toOptions(LABEL_DOENCA)}
                    value={respostas.doencas}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        doencas: v as DoencaGrave[],
                      }))
                    }
                  />
                )}

                {step === 3 && (
                  <StepCard
                    question="Você tem laudo médico que comprove a doença?"
                    type="single"
                    options={toOptions(LABEL_DOCUMENTACAO)}
                    value={respostas.documentacao}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        documentacao: v as DocumentacaoMedica,
                      }))
                    }
                  />
                )}

                {step === 4 && (
                  <StepCard
                    question="Quando você foi diagnosticado(a)?"
                    type="single"
                    options={toOptions(LABEL_DATA_DIAGNOSTICO)}
                    value={respostas.dataDiagnostico}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        dataDiagnostico: v as DataDiagnostico,
                      }))
                    }
                  />
                )}

                {step === 5 && (
                  <StepCard
                    question="Qual o valor BRUTO mensal da sua aposentadoria, reforma ou pensão?"
                    helper="Considere apenas os proventos (não inclua aluguéis ou outras rendas)."
                    type="single"
                    options={toOptions(LABEL_FAIXA_RENDA)}
                    value={respostas.faixaRenda}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        faixaRenda: v as FaixaRenda,
                      }))
                    }
                  />
                )}

                {step === 6 && (
                  <StepCard
                    question="Você já pediu a isenção do IR para a Receita Federal ou para o INSS/órgão pagador?"
                    type="single"
                    options={toOptions(LABEL_PEDIDO_ADMINISTRATIVO)}
                    value={respostas.pedidoAdministrativo}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        pedidoAdministrativo: v as PedidoAdministrativo,
                      }))
                    }
                  />
                )}

                {step === 7 && (
                  <StepCard
                    question="O que mais te preocupa hoje?"
                    type="single"
                    options={toOptions(LABEL_DUVIDA_IR)}
                    value={respostas.duvidaPrincipal}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        duvidaPrincipal: v as DuvidaPrincipalIR,
                      }))
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-between gap-3 border-t border-tayah-border-soft pt-6">
            <button
              type="button"
              onClick={voltar}
              disabled={step === 1}
              className="inline-flex items-center gap-2 rounded-md border-2 border-tayah-border-card bg-tayah-white px-5 py-3 font-sans text-sm font-semibold text-tayah-text-muted transition-colors hover:border-tayah-text-muted hover:text-tayah-text-strong disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-tayah-border-card disabled:hover:text-tayah-text-muted"
            >
              <span aria-hidden>←</span> Voltar
            </button>
            <button
              type="button"
              onClick={avancar}
              disabled={!podeAvancar}
              className="inline-flex items-center gap-2 rounded-md bg-tayah-red px-6 py-3 font-sans text-sm font-semibold text-tayah-white transition-all duration-200 hover:scale-[1.02] hover:bg-tayah-red-dark disabled:cursor-not-allowed disabled:bg-tayah-border-card disabled:text-tayah-text-muted disabled:hover:scale-100 disabled:hover:bg-tayah-border-card"
            >
              {step === TOTAL_PASSOS ? "Ver diagnóstico" : "Próximo"}
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center font-sans text-[11px] leading-relaxed text-tayah-text-muted">
          Suas respostas ficam armazenadas apenas no seu navegador até você
          enviar os dados no final. Estimativa preliminar — não constitui
          parecer jurídico nem tributário.
        </p>
      </div>
    </main>
  );
}
