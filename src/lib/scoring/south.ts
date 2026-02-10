import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import type { AnswerRow } from "@/lib/db/answers";

export type SouthLateralScore = {
  lateralId: string;
  lateralName: string;
  weight: number; // 0-100
  points: number;
  maxPoints: number;
  percent: number; // 0-100
};

export type SouthScoreResult = {
  score: number; // 0-100
  level: { label: string; description?: string } | null;
  lateralScores: SouthLateralScore[];
};

function coerceNumber(v: unknown) {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function maxOptionScore(options: unknown): number {
  const arr = Array.isArray(options) ? options : [];
  let max = 0;
  for (const opt of arr) {
    if (typeof opt === "object" && opt && "score" in opt) {
      const score = (opt as { score?: unknown }).score;
      if (typeof score === "number" && Number.isFinite(score)) max = Math.max(max, score);
    }
  }
  return max;
}

export function computeSouthScores({
  template,
  answers,
}: {
  template: DiagnosticTemplate;
  answers: AnswerRow[];
}): SouthScoreResult {
  const pointsByQuestionId = new Map<string, number | null>();
  for (const a of answers) pointsByQuestionId.set(a.question_id, coerceNumber(a.score_computed));

  const lateralScores: SouthLateralScore[] = template.diagnostic.cardinal.laterals.map((l) => {
    const qs = l.questions.filter((q) => q.type === "single_choice");
    const maxPoints = qs.reduce((acc, q) => acc + maxOptionScore(q.options), 0);
    const points = qs.reduce((acc, q) => acc + (pointsByQuestionId.get(q.id) ?? 0), 0);
    const percent = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 0;
    return {
      lateralId: l.id,
      lateralName: l.name,
      weight: l.weight,
      points,
      maxPoints,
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

