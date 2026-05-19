"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function DisclaimerLegalGlobal() {
  const [open, setOpen] = useState(false);

  return (
    <section className="border-t border-tayah-white/10 bg-tayah-black">
      <div className="container-tayah py-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="aviso-legal-conteudo"
          className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-widest text-tayah-white/60 transition-colors hover:text-tayah-white"
        >
          <span
            aria-hidden
            className="inline-block leading-none transition-transform duration-200"
            style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
          >
            ▶
          </span>
          Ler aviso legal completo
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="aviso-legal-conteudo"
              key="content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              style={{ overflow: "hidden" }}
            >
              <p className="mt-4 max-w-3xl font-sans text-[11px] leading-relaxed text-tayah-white/55">
                Esta calculadora é uma estimativa preliminar baseada nas
                respostas informadas e na tabela progressiva de IR vigente em
                2026. Os valores em reais{" "}
                <strong className="text-tayah-white/80">não</strong> consideram
                correção monetária, juros de mora ou dedução de dependentes, e{" "}
                <strong className="text-tayah-white/80">não</strong> constituem
                parecer jurídico nem garantia de êxito perante a Receita
                Federal ou o Poder Judiciário. A isenção do art. 6º, XIV, da
                Lei 7.713/1988 depende de: (i) situação previdenciária
                qualificada (aposentado, reformado ou pensionista); (ii)
                diagnóstico de uma das doenças listadas em lei; (iii)
                comprovação por laudo médico (oficial ou particular, conforme
                Súmula 598/STJ). O prazo para repetição de indébito tributário
                é de 5 anos (art. 168, I, CTN).
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
