import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import type { AnswerRow } from "@/lib/db/answers";

export type EastRedFlag = {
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

export function computeEastRedFlags({
  template,
  answers,
}: {
  template: DiagnosticTemplate;
  answers: AnswerRow[];
}): EastRedFlag[] {
  const byId = new Map(answers.map((a) => [a.question_id, a]));
  const flags: EastRedFlag[] = [];

  // Regras: se `redFlagIf` contiver a resposta, dispara.
  for (const lateral of template.diagnostic.cardinal.laterals) {
    for (const q of lateral.questions) {
      if (q.type !== "single_choice") continue;
      const ans = getAnswerValue(byId.get(q.id));
      if (q.redFlagIf?.includes(ans)) {
        flags.push({
          id: `rf_${q.id}`,
          questionId: q.id,
          title: `Ruído na comunicação — ${lateral.name}`,
          meaning: `${lateral.name}: "${q.text}" está no pior cenário.`,
          consequence: "A presença vira improviso e a conversão tende a cair.",
          firstFix: "Revisar mensagem, bio/primeira dobra e intenção do conteúdo antes de escalar volume.",
        });
      }
    }
  }

  return flags;
}

