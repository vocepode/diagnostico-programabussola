import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import type { AnswerRow } from "@/lib/db/answers";

export type LateralScore = {
  lateralId: string;
  lateralName: string;
  weight: number;
  score: number; // 0-100
};

export type ScoreResult = {
  northScore: number; // 0-100
  level: { label: string; description?: string } | null;
  lateralScores: LateralScore[];
};

export function computeScores({
  template,
  answers,
}: {
  template: DiagnosticTemplate;
  answers: AnswerRow[];
}): ScoreResult {
  const scoreByQuestionId = new Map<string, number | null>();
  for (const a of answers) scoreByQuestionId.set(a.question_id, a.score_computed);

  const lateralScores: LateralScore[] = template.diagnostic.cardinal.laterals.map((l) => {
    const scoredQuestions = l.questions
      .filter((q) => q.type === "single_choice")
      .map((q) => scoreByQuestionId.get(q.id))
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));

    const avg =
      scoredQuestions.length === 0
        ? 0
        : scoredQuestions.reduce((acc, v) => acc + v, 0) / scoredQuestions.length;

    return {
      lateralId: l.id,
      lateralName: l.name,
      weight: l.weight,
      score: Math.round(avg),
    };
  });

  const northScore = Math.round(
    lateralScores.reduce((acc, ls) => acc + ls.score * ls.weight, 0) / 100,
  );

  const level =
    template.diagnostic.scoring.levels.find((lvl) => northScore >= lvl.min && northScore <= lvl.max) ??
    null;

  return {
    northScore,
    level: level ? { label: level.label, description: level.description } : null,
    lateralScores,
  };
}

