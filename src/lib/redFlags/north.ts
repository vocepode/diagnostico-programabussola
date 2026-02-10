import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import type { AnswerRow } from "@/lib/db/answers";

export type RedFlag = {
  id: string;
  title: string;
  meaning: string;
  consequence: string;
  firstFix: string;
  questionId: string;
};

function getAnswerValue(answer: AnswerRow | undefined) {
  const raw = answer?.value as { value?: string } | null | undefined;
  return (raw?.value ?? "").toString();
}

export function computeNorthRedFlags({
  template,
  answers,
}: {
  template: DiagnosticTemplate;
  answers: AnswerRow[];
}): RedFlag[] {
  const byId = new Map(answers.map((a) => [a.question_id, a]));

  const flags: RedFlag[] = [];

  const pos1 = getAnswerValue(byId.get("pos_1"));
  if (pos1.toLowerCase() === "não" || pos1.toLowerCase() === "nao") {
    flags.push({
      id: "rf_pos_message_confusing",
      questionId: "pos_1",
      title: "Mensagem confusa",
      meaning: "Você não consegue explicar o negócio em 1 frase clara.",
      consequence: "O mercado não entende rápido e a conversão cai.",
      firstFix: "Definir a frase de 1 linha (cliente + problema + transformação).",
    });
  }

  const pv3 = getAnswerValue(byId.get("pv_3"));
  if (pv3.toLowerCase().startsWith("semp")) {
    flags.push({
      id: "rf_pv_low_value",
      questionId: "pv_3",
      title: "Baixo valor percebido",
      meaning: "Seu preço é sempre questionado.",
      consequence: "Você perde margem, trava escala e atrai cliente errado.",
      firstFix: "Clarificar proposta de valor e provas de transformação.",
    });
  }

  const aud3 = getAnswerValue(byId.get("aud_3"));
  if (aud3.toLowerCase().includes("fora")) {
    flags.push({
      id: "rf_aud_unqualified_acquisition",
      questionId: "aud_3",
      title: "Aquisição desqualificada",
      meaning: "Seu conteúdo atrai pessoas fora do perfil.",
      consequence: "Você gasta energia com lead ruim e desalinha a oferta.",
      firstFix: "Ajustar promessa e recortes de público no conteúdo de aquisição.",
    });
  }

  const port2 = getAnswerValue(byId.get("port_2"));
  if (port2.toLowerCase().includes("apagando")) {
    flags.push({
      id: "rf_port_dispersion",
      questionId: "port_2",
      title: "Dispersão e reatividade",
      meaning: "Você está apagando incêndio (sem foco operacional).",
      consequence: "A entrega perde consistência e o crescimento vira aleatório.",
      firstFix: "Reduzir frentes e organizar uma esteira simples (entrada → core → upsell).",
    });
  }

  const dec3 = getAnswerValue(byId.get("dec_3"));
  if (dec3.toLowerCase().includes("reat")) {
    flags.push({
      id: "rf_dec_anxiety_management",
      questionId: "dec_3",
      title: "Gestão por ansiedade",
      meaning: "Decisões diárias são reativas.",
      consequence: "A prioridade do ciclo não guia a execução e o time se perde.",
      firstFix: "Definir 1 prioridade do ciclo e critérios de decisão do dia a dia.",
    });
  }

  const crit2 = getAnswerValue(byId.get("crit_2"));
  if (crit2.toLowerCase().includes("muitas")) {
    flags.push({
      id: "rf_crit_opportunity_sabotage",
      questionId: "crit_2",
      title: "Sabotagem por oportunidade",
      meaning: "Você aceita muitas coisas que te afastam do Norte.",
      consequence: "O negócio perde coerência e vira refém do curto prazo.",
      firstFix: "Criar lista de 'não entra' e validar toda oportunidade contra o Norte.",
    });
  }

  // Evita flags para questionId que não existe no template (segurança)
  const templateIds = new Set(
    template.diagnostic.cardinal.laterals.flatMap((l) => l.questions.map((q) => q.id)),
  );
  return flags.filter((f) => templateIds.has(f.questionId));
}

