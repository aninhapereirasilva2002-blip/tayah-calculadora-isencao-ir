import CalendarIcon from "@/components/icons/Calendar";
import {
  formatBRL,
  type RestituicaoEstimada,
} from "@/lib/calculo-isencao-ir";

interface Props {
  calculo: RestituicaoEstimada;
}

export default function CardEconomiaPotencial({ calculo }: Props) {
  return (
    <section
      className="rounded-2xl p-8 md:p-10"
      style={{ backgroundColor: "#C8E6E0" }}
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-5 md:gap-6">
        <div className="md:col-span-3">
          <div className="flex items-center gap-3">
            <CalendarIcon className="h-9 w-9 text-tayah-red" />
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[1.5px] text-tayah-text-muted">
              Restituição + economia potencial (10 anos)
            </p>
          </div>
          <p className="mt-3 font-serif text-[40px] font-bold leading-none text-tayah-red md:text-[48px]">
            {formatBRL(calculo.totalPotencial10Anos)}
          </p>
          <p className="mt-3 font-sans text-sm leading-relaxed text-tayah-text-muted md:text-base">
            5 anos retroativos (art. 168, CTN) + 5 anos de economia futura
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Restituição: <strong>{formatBRL(calculo.restituicao5AnosPassados)}</strong>
            {" · "}Economia futura: <strong>{formatBRL(calculo.economia5AnosFuturos)}</strong>
          </p>
        </div>

        <div className="md:col-span-2 md:text-right">
          <p className="font-sans text-[13px] font-semibold text-tayah-text-strong">
            Fundamento jurídico
          </p>
          <p className="mt-2 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Lei 7.713/1988, art. 6º, XIV
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            STJ — Súmula 598
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            CTN, art. 168, I — prescrição 5 anos
          </p>
        </div>
      </div>
    </section>
  );
}
