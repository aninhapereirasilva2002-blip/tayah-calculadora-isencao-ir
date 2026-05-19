import {
  type DocumentacaoMedica,
  type DoencaGrave,
  type RespostasIsencaoIR,
  type SituacaoPrevidenciaria,
} from "./types";

export type NivelDiagnostico = "FORTE" | "MEDIO" | "FRACO";

export type TipoSinalizacao = "critico" | "atencao" | "positivo";

export interface Sinalizacao {
  tipo: TipoSinalizacao;
  texto: string;
}

export interface DiagnosticoIsencaoIR {
  pontuacao: number;
  nivel: NivelDiagnostico;
  mensagemPrincipal: string;
  sinalizacoes: Sinalizacao[];
  detalhes: {
    pontosSituacao: number;
    pontosDoenca: number;
    pontosDocumentacao: number;
    pontuacaoBruta: number;
  };
  requisitosAtendidos: number; // 0..3
}

// REQUISITO 1 — Situação previdenciária (peso 35)
const PONTOS_SITUACAO: Record<SituacaoPrevidenciaria, number> = {
  "aposentado-inss": 35,
  "aposentado-rpps": 35,
  "reformado-militar": 35,
  pensionista: 35,
  outra: 15,
  ativa: 0,
};

const SITUACOES_QUALIFICADAS: SituacaoPrevidenciaria[] = [
  "aposentado-inss",
  "aposentado-rpps",
  "reformado-militar",
  "pensionista",
];

// REQUISITO 3 — Documentação (peso 20)
const PONTOS_DOCUMENTACAO: Record<DocumentacaoMedica, number> = {
  "laudo-oficial": 20,
  "laudo-particular": 18,
  "exames-sem-laudo": 10,
  "sem-documentacao": 0,
};

function temDoencaDoRol(doencas: DoencaGrave[]): boolean {
  return doencas.some((d) => d !== "nenhuma");
}

// REQUISITO 2 — Doença grave (peso 45)
function pontuarDoenca(doencas: DoencaGrave[]): number {
  return temDoencaDoRol(doencas) ? 45 : 0;
}

function mensagemPorNivel(nivel: NivelDiagnostico): string {
  switch (nivel) {
    case "FORTE":
      return "Os indicadores apontam alta probabilidade de êxito no reconhecimento da isenção do IR (Lei 7.713/1988, art. 6º, XIV). Recomenda-se formalizar o pedido administrativo e, se necessário, ação judicial respaldada na Súmula 598/STJ.";
    case "MEDIO":
      return "Há indícios consistentes de direito à isenção, mas com pontos de atenção — geralmente relacionados à documentação médica ou ao tipo de laudo. Com ajustes pontuais, a tese é sustentável.";
    case "FRACO":
      return "Os indicadores apontam baixa probabilidade de êxito no momento. Em regra, falta o requisito previdenciário (estar aposentado/reformado/pensionista) ou enquadramento em uma das 16 doenças do art. 6º, XIV.";
  }
}

function gerarSinalizacoes(r: RespostasIsencaoIR): Sinalizacao[] {
  const sin: Sinalizacao[] = [];

  // Situação previdenciária
  if (r.situacaoPrevidenciaria === "ativa") {
    sin.push({
      tipo: "critico",
      texto:
        "Você está na ativa — a isenção do art. 6º, XIV só se aplica a aposentados, reformados e pensionistas. Pode ser necessário aguardar a aposentadoria.",
    });
  } else if (r.situacaoPrevidenciaria === "outra") {
    sin.push({
      tipo: "atencao",
      texto:
        "Situação previdenciária fora das hipóteses típicas — é preciso verificar se há enquadramento legal (a isenção exige condição de aposentado, reformado ou pensionista).",
    });
  }

  // Doença grave
  const apenasNenhuma =
    r.doencas.length === 1 && r.doencas[0] === "nenhuma";
  const naoMarcouNada = r.doencas.length === 0;

  if (apenasNenhuma || naoMarcouNada) {
    sin.push({
      tipo: "critico",
      texto:
        "Você marcou 'Nenhuma das doenças' — verifique se sua condição se enquadra em interpretação ampliativa do rol legal (algumas patologias correlatas já foram reconhecidas pela jurisprudência).",
    });
  }

  // Documentação
  if (r.documentacao === "sem-documentacao") {
    sin.push({
      tipo: "critico",
      texto:
        "Sem documentação médica — é essencial obter um laudo. A Súmula 598/STJ aceita laudo médico particular, mas algum documento técnico é indispensável.",
    });
  } else if (r.documentacao === "exames-sem-laudo") {
    sin.push({
      tipo: "atencao",
      texto:
        "Falta laudo médico formal — a Súmula 598/STJ aceita laudo particular, mas é essencial ter um documento que ateste a doença com CID e data do diagnóstico.",
    });
  } else if (r.documentacao === "laudo-particular") {
    sin.push({
      tipo: "atencao",
      texto:
        "Laudo particular é aceito pela Súmula 598/STJ. A perícia oficial ainda é o ideal, mas o caminho administrativo/judicial é viável.",
    });
  }

  // Pedido administrativo
  if (r.pedidoAdministrativo === "negado") {
    sin.push({
      tipo: "atencao",
      texto:
        "Pedido administrativo já negado — o caminho indicado é a ação judicial, em que o juiz pode reconhecer a doença por outros meios (Súmula 598/STJ).",
    });
  } else if (r.pedidoAdministrativo === "deferido") {
    sin.push({
      tipo: "positivo",
      texto:
        "Isenção já deferida — verificar se há valores retroativos a recuperar dos 5 anos anteriores à decisão (art. 168, I, CTN).",
    });
  } else if (r.pedidoAdministrativo === "em-analise") {
    sin.push({
      tipo: "atencao",
      texto:
        "Pedido em análise — acompanhamento técnico aumenta as chances de deferimento e evita necessidade de judicialização.",
    });
  }

  // Caso "happy path": todos os 3 requisitos atendidos sem nenhum crítico
  const situacaoOK =
    r.situacaoPrevidenciaria !== null &&
    SITUACOES_QUALIFICADAS.includes(r.situacaoPrevidenciaria);
  const doencaOK = temDoencaDoRol(r.doencas);
  const documentacaoOK =
    r.documentacao === "laudo-oficial" ||
    r.documentacao === "laudo-particular";
  const semCriticos = sin.every((s) => s.tipo !== "critico");

  if (situacaoOK && doencaOK && documentacaoOK && semCriticos) {
    sin.unshift({
      tipo: "positivo",
      texto:
        "Os três requisitos cumulativos do art. 6º, XIV (situação previdenciária qualificada, doença do rol legal e comprovação por laudo) aparentam estar atendidos.",
    });
  }

  return sin;
}

export function contarRequisitosAtendidos(r: RespostasIsencaoIR): number {
  let count = 0;

  if (
    r.situacaoPrevidenciaria !== null &&
    SITUACOES_QUALIFICADAS.includes(r.situacaoPrevidenciaria)
  ) {
    count++;
  }
  if (temDoencaDoRol(r.doencas)) count++;
  if (
    r.documentacao === "laudo-oficial" ||
    r.documentacao === "laudo-particular"
  ) {
    count++;
  }

  return count;
}

export function gerarDiagnosticoIsencaoIR(
  r: RespostasIsencaoIR
): DiagnosticoIsencaoIR {
  if (
    !r.situacaoPrevidenciaria ||
    !r.documentacao ||
    !r.dataDiagnostico ||
    !r.faixaRenda ||
    !r.pedidoAdministrativo ||
    !r.duvidaPrincipal
  ) {
    throw new Error("Respostas incompletas — não é possível gerar diagnóstico.");
  }

  const pontosSituacao = PONTOS_SITUACAO[r.situacaoPrevidenciaria];
  const pontosDoenca = pontuarDoenca(r.doencas);
  const pontosDocumentacao = PONTOS_DOCUMENTACAO[r.documentacao];

  const pontuacaoBruta = pontosSituacao + pontosDoenca + pontosDocumentacao;
  const pontuacao = Math.max(0, Math.min(100, pontuacaoBruta));

  const nivel: NivelDiagnostico =
    pontuacao >= 80 ? "FORTE" : pontuacao >= 50 ? "MEDIO" : "FRACO";

  const sinalizacoes = gerarSinalizacoes(r);
  const mensagemPrincipal = mensagemPorNivel(nivel);
  const requisitosAtendidos = contarRequisitosAtendidos(r);

  return {
    pontuacao,
    nivel,
    mensagemPrincipal,
    sinalizacoes,
    detalhes: {
      pontosSituacao,
      pontosDoenca,
      pontosDocumentacao,
      pontuacaoBruta,
    },
    requisitosAtendidos,
  };
}
