import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import type { AnswerRow } from "@/lib/db/answers";

export type SouthRedFlag = {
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

function firstFixForLateral(lateralId: string) {
  switch (lateralId) {
    case "SUL-01":
      return "Definir cadência (semanal/mensal), pauta fixa e responsáveis. Registrar decisões e próximos passos.";
    case "SUL-02":
      return "Clarificar autoridade de decisão, critérios e registro. Criar um fluxo simples de acompanhamento.";
    case "SUL-03":
      return "Definir funções, responsabilidades e um onboarding mínimo com checklist e treinamento.";
    case "SUL-04":
      return "Escolher 1–2 casos de uso de IA (conteúdo/atendimento/rotinas) e padronizar o processo com automações simples.";
    case "SUL-05":
      return "Mapear dependências e gargalos críticos, criar redundância e documentar processos-chave.";
    default:
      return "Padronizar o processo e criar rotina mínima de gestão.";
  }
}

export function computeSouthRedFlags({
  template,
  answers,
}: {
  template: DiagnosticTemplate;
  answers: AnswerRow[];
}): SouthRedFlag[] {
  const byId = new Map(answers.map((a) => [a.question_id, a]));
  const flags: SouthRedFlag[] = [];

  for (const lateral of template.diagnostic.cardinal.laterals) {
    for (const q of lateral.questions) {
      if (q.type !== "single_choice") continue;
      const ans = getAnswerValue(byId.get(q.id));
      if (!q.redFlagIf?.includes(ans)) continue;

      flags.push({
        id: `rf_${q.id}`,
        questionId: q.id,
        title: `Risco de colapso de sustentação — ${lateral.name}`,
        meaning: `${lateral.name}: "${q.text}" está no pior cenário.`,
        consequence: "O crescimento tende a aumentar ruído, ansiedade e dependência do dono, degradando operação e caixa.",
        firstFix: firstFixForLateral(lateral.id),
      });
    }
  }

  return flags;
}

