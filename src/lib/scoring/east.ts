import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import type { AnswerRow } from "@/lib/db/answers";

export type EastLateralScore = {
  lateralId: string;
  lateralName: string;
  weight: number; // 0-100 (strategic)
  avgPoints: number; // 0-10
  percent: number; // 0-100 (avgPoints/10)
};

export type EastScoreResult = {
  score: number; // 0-100
  level: { label: string; description?: string } | null;
  lateralScores: EastLateralScore[];
};

function coerceNumber(v: unknown) {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export function computeEastScores({
  template,
  answers,
}: {
  template: DiagnosticTemplate;
  answers: AnswerRow[];
}): EastScoreResult {
  const pointsByQuestionId = new Map<string, number | null>();
  for (const a of answers) pointsByQuestionId.set(a.question_id, coerceNumber(a.score_computed));

  const lateralScores: EastLateralScore[] = template.diagnostic.cardinal.laterals.map((l) => {
    const qs = l.questions.filter((q) => q.type === "single_choice");
    const sum = qs.reduce((acc, q) => acc + (pointsByQuestionId.get(q.id) ?? 0), 0);
    const avg = qs.length > 0 ? sum / qs.length : 0; // 0-10
    const percent = Math.round((avg / 10) * 100);
    return {
      lateralId: l.id,
      lateralName: l.name,
      weight: l.weight,
      avgPoints: Math.round(avg * 10) / 10,
      percent,
    };
  });

  const score = Math.round(
    lateralScores.reduce((acc, l) => acc + l.percent * l.weight, 0) / 100,
  );

  const level =
    template.diagnostic.scoring.levels.find((lvl) => score >= lvl.min && score <= lvl.max) ?? null;

  return {
    score,
    level: level ? { label: level.label, description: level.description } : null,
    lateralScores,
  };
}

