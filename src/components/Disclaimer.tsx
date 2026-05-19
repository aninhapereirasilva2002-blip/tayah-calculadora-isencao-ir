type Variant = "footer" | "inline";

export default function Disclaimer({ variant = "footer" }: { variant?: Variant }) {
  if (variant === "inline") {
    return (
      <p className="text-xs leading-relaxed text-tayah-gray-300">
        Estimativa preliminar. Não constitui parecer jurídico nem garantia de
        êxito perante a Receita Federal ou o Poder Judiciário.
      </p>
    );
  }

  return (
    <p className="text-xs leading-relaxed text-tayah-gray-300">
      Esta ferramenta é uma estimativa preliminar com base na tabela
      progressiva de IR 2026. Não constitui parecer jurídico nem garantia de
      êxito. A isenção do art. 6º, XIV, da Lei 7.713/1988 depende de situação
      previdenciária qualificada, diagnóstico de doença do rol legal e laudo
      médico (Súmula 598/STJ).
    </p>
  );
}
