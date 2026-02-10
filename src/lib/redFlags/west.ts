import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import type { AnswerRow } from "@/lib/db/answers";
import type { RedFlagItem } from "@/components/redflags/RedFlagList";

export type WestRedFlag = RedFlagItem & { questionId: string; lateralId: string };

function coerceNumber(v: unknown) {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function firstFixByLateral(lateralId: string) {
  switch (lateralId) {
    case "oferta":
      return "Definir oferta campeã, clarear proposta e reforçar valor além do preço (promessa, prova, diferenciais).";
    case "processo_vendas":
      return "Criar script/cadência no WhatsApp, padronizar atendimento, treinar time e organizar CRM (mesmo que simples).";
    case "conversao":
      return "Mapear funil por canal e medir conversão (entrada → proposta → fechamento) para achar o gargalo real.";
    case "previsibilidade":
      return "Montar calendário comercial e rotina de forecast (metas, campanhas, datas estratégicas, acompanhamento semanal).";
    default:
      return "Padronizar o processo e criar uma rotina mínima de acompanhamento.";
  }
}

export function computeWestRedFlags({
  template,
  answers,
}: {
  template: DiagnosticTemplate;
  answers: AnswerRow[];
}): WestRedFlag[] {
  const scoreByQuestionId = new Map<string, number | null>();
  for (const a of answers) scoreByQuestionId.set(a.question_id, coerceNumber(a.score_computed));

  const flags: WestRedFlag[] = [];

  for (const lateral of template.diagnostic.cardinal.laterals) {
    for (const q of lateral.questions) {
      if (q.type !== "single_choice") continue;
      const score = scoreByQuestionId.get(q.id);
      if (score == null) continue;
      if (score !== 0) continue;

      flags.push({
        id: `rf_${q.id}`,
        questionId: q.id,
        lateralId: lateral.id,
        title: `Gargalo crítico de vendas — ${lateral.name}`,
        meaning: `${lateral.name}: "${q.text}" está no pior cenário (score 0).`,
        consequence: "O sistema depende de esforço heroico, perde previsibilidade e a conversão tende a oscilar.",
        firstFix: firstFixByLateral(lateral.id),
      });
    }
  }

  return flags;
}

