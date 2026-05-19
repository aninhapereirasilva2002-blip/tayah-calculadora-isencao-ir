// ============================================================================
// SCHEMA ISENÇÃO IR — Lei 7.713/1988, art. 6º, XIV / Súmula 598/STJ
// ============================================================================

export type SituacaoPrevidenciaria =
  | "aposentado-inss"
  | "aposentado-rpps"
  | "reformado-militar"
  | "pensionista"
  | "ativa"
  | "outra";

export type DoencaGrave =
  | "cancer"
  | "cardiopatia"
  | "parkinson"
  | "esclerose-multipla"
  | "paralisia"
  | "cegueira"
  | "nefropatia"
  | "hepatopatia"
  | "aids"
  | "tuberculose"
  | "hanseniase"
  | "alienacao-mental"
  | "espondiloartrose"
  | "paget"
  | "fibrose-cistica"
  | "radiacao"
  | "nenhuma";

export type DocumentacaoMedica =
  | "laudo-oficial"
  | "laudo-particular"
  | "exames-sem-laudo"
  | "sem-documentacao";

export type DataDiagnostico =
  | "menos-1-ano"
  | "1-a-3-anos"
  | "3-a-5-anos"
  | "mais-5-anos"
  | "nao-sei";

export type FaixaRenda =
  | "ate-2428"
  | "2429-4000"
  | "4001-6500"
  | "6501-10000"
  | "10001-15000"
  | "15001-25000"
  | "acima-25000";

export type PedidoAdministrativo =
  | "negado"
  | "em-analise"
  | "deferido"
  | "nunca-pedi"
  | "nao-sei";

export type DuvidaPrincipalIR =
  | "parar-pagar"
  | "recuperar-pago"
  | "receio-laudo"
  | "negado-judicial"
  | "comecar-zero"
  | "outra";

export interface RespostasIsencaoIR {
  situacaoPrevidenciaria: SituacaoPrevidenciaria | null;
  doencas: DoencaGrave[];
  documentacao: DocumentacaoMedica | null;
  dataDiagnostico: DataDiagnostico | null;
  faixaRenda: FaixaRenda | null;
  pedidoAdministrativo: PedidoAdministrativo | null;
  duvidaPrincipal: DuvidaPrincipalIR | null;
}

export const RESPOSTAS_ISENCAO_VAZIAS: RespostasIsencaoIR = {
  situacaoPrevidenciaria: null,
  doencas: [],
  documentacao: null,
  dataDiagnostico: null,
  faixaRenda: null,
  pedidoAdministrativo: null,
  duvidaPrincipal: null,
};

export const STORAGE_KEY_ISENCAO = "tayah:isencao-ir:respostas";

export const PONTO_MEDIO_RENDA: Record<FaixaRenda, number> = {
  "ate-2428": 2_000,
  "2429-4000": 3_200,
  "4001-6500": 5_250,
  "6501-10000": 8_250,
  "10001-15000": 12_500,
  "15001-25000": 20_000,
  "acima-25000": 35_000,
};

export const LABEL_SITUACAO_PREVIDENCIARIA: Record<
  SituacaoPrevidenciaria,
  string
> = {
  "aposentado-inss": "Aposentado(a) pelo INSS",
  "aposentado-rpps": "Aposentado(a) por regime próprio (servidor público)",
  "reformado-militar": "Reformado(a) militar",
  pensionista: "Pensionista (recebo pensão por morte)",
  ativa: "Estou na ativa (ainda trabalho)",
  outra: "Outra situação",
};

export const LABEL_DOENCA: Record<DoencaGrave, string> = {
  cancer: "Câncer (neoplasia maligna)",
  cardiopatia: "Cardiopatia grave",
  parkinson: "Doença de Parkinson",
  "esclerose-multipla": "Esclerose múltipla",
  paralisia: "Paralisia irreversível e incapacitante",
  cegueira: "Cegueira (incluindo monocular)",
  nefropatia: "Nefropatia grave (doença renal grave)",
  hepatopatia: "Hepatopatia grave (doença hepática grave)",
  aids: "AIDS / HIV",
  tuberculose: "Tuberculose ativa",
  hanseniase: "Hanseníase",
  "alienacao-mental": "Alienação mental (transtorno mental grave)",
  espondiloartrose: "Espondiloartrose anquilosante",
  paget: "Doença de Paget em estado avançado",
  "fibrose-cistica": "Fibrose cística",
  radiacao: "Contaminação por radiação",
  nenhuma: "Nenhuma das acima",
};

export const LABEL_DOCUMENTACAO: Record<DocumentacaoMedica, string> = {
  "laudo-oficial": "Sim, laudo de hospital/médico público (perícia oficial)",
  "laudo-particular": "Sim, laudo de médico particular ou clínica",
  "exames-sem-laudo":
    "Tenho exames e prontuário, mas ainda não tenho laudo formal",
  "sem-documentacao": "Não tenho documentação médica",
};

export const LABEL_DATA_DIAGNOSTICO: Record<DataDiagnostico, string> = {
  "menos-1-ano": "Há menos de 1 ano",
  "1-a-3-anos": "Entre 1 e 3 anos",
  "3-a-5-anos": "Entre 3 e 5 anos",
  "mais-5-anos": "Há mais de 5 anos",
  "nao-sei": "Não sei a data exata",
};

export const LABEL_FAIXA_RENDA: Record<FaixaRenda, string> = {
  "ate-2428": "Até R$ 2.428 (provavelmente já isento)",
  "2429-4000": "R$ 2.429 a R$ 4.000",
  "4001-6500": "R$ 4.001 a R$ 6.500",
  "6501-10000": "R$ 6.501 a R$ 10.000",
  "10001-15000": "R$ 10.001 a R$ 15.000",
  "15001-25000": "R$ 15.001 a R$ 25.000",
  "acima-25000": "Acima de R$ 25.000",
};

export const LABEL_PEDIDO_ADMINISTRATIVO: Record<PedidoAdministrativo, string> =
  {
    negado: "Sim, e foi negado",
    "em-analise": "Sim, e está em análise",
    deferido: "Sim, e foi deferido (já recebo isento)",
    "nunca-pedi": "Não, nunca pedi",
    "nao-sei": "Não sei se foi pedido",
  };

export const LABEL_DUVIDA_IR: Record<DuvidaPrincipalIR, string> = {
  "parar-pagar": "Quero parar de pagar IR daqui pra frente",
  "recuperar-pago": "Quero recuperar o IR que paguei nos últimos anos",
  "receio-laudo": "Tenho receio de o INSS não aceitar meu laudo",
  "negado-judicial": "Já tive o pedido negado e quero entrar na justiça",
  "comecar-zero": "Estou pensando em começar agora, do zero",
  outra: "Outra dúvida",
};
