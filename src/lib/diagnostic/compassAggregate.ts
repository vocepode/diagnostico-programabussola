import "server-only";

import { getLatestSnapshot, type ScoreSnapshotRow } from "@/lib/db/snapshots";

export type CompassCardinal = "NORTE" | "LESTE" | "OESTE" | "SUL";

export type CompassAggregate = {
  snapshots: Record<Lowercase<CompassCardinal>, ScoreSnapshotRow | null>;
  scores: Record<Lowercase<CompassCardinal>, number | null>;
  overallScore: number | null;
  overallLevel: {
    label: "Crítico" | "Instável" | "Em Construção" | "Estratégico" | "Governado";
    min: number;
    max: number;
  } | null;
  criticalCardinal: CompassCardinal | null;
  criticalReason: "red_flags_south" | "red_flags_west" | "lowest_score" | null;
};

function hasAnyRedFlags(v: unknown): boolean {
  if (!v) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v as Record<string, unknown>).length > 0;
  return Boolean(v);
}

export function getOverallLevel(score: number): CompassAggregate["overallLevel"] {
  if (score <= 39) return { label: "Crítico", min: 0, max: 39 };
  if (score <= 59) return { label: "Instável", min: 40, max: 59 };
  if (score <= 74) return { label: "Em Construção", min: 60, max: 74 };
  if (score <= 89) return { label: "Estratégico", min: 75, max: 89 };
  return { label: "Governado", min: 90, max: 100 };
}

function tieBreakOrder(a: CompassCardinal, b: CompassCardinal) {
  const order: CompassCardinal[] = ["SUL", "OESTE", "LESTE", "NORTE"];
  return order.indexOf(a) - order.indexOf(b);
}

export async function loadCompassAggregate(diagnosisId: string): Promise<CompassAggregate> {
  const [north, east, west, south] = await Promise.all([
    getLatestSnapshot({ diagnosisId, cardinal: "NORTE" }),
    getLatestSnapshot({ diagnosisId, cardinal: "LESTE" }),
    getLatestSnapshot({ diagnosisId, cardinal: "OESTE" }),
    getLatestSnapshot({ diagnosisId, cardinal: "SUL" }),
  ]);

  const scores = {
    norte: north?.north_score ?? null,
    leste: east?.north_score ?? null,
    oeste: west?.north_score ?? null,
    sul: south?.north_score ?? null,
  } as const;

  const availableScores = Object.values(scores).filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
  const overallScore =
    availableScores.length === 4
      ? Math.round(availableScores.reduce((a, b) => a + b, 0) / 4)
      : null;

  let criticalCardinal: CompassCardinal | null = null;
  let criticalReason: CompassAggregate["criticalReason"] = null;

  // Regra do usuário: só red flags de SUL/OESTE sobrepõem score.
  if (hasAnyRedFlags(south?.red_flags)) {
    criticalCardinal = "SUL";
    criticalReason = "red_flags_south";
  } else if (hasAnyRedFlags(west?.red_flags)) {
    criticalCardinal = "OESTE";
    criticalReason = "red_flags_west";
  } else {
    const entries: Array<[CompassCardinal, number]> = [
      ["NORTE", scores.norte ?? Number.POSITIVE_INFINITY],
      ["LESTE", scores.leste ?? Number.POSITIVE_INFINITY],
      ["OESTE", scores.oeste ?? Number.POSITIVE_INFINITY],
      ["SUL", scores.sul ?? Number.POSITIVE_INFINITY],
    ].filter(([, v]) => Number.isFinite(v) && v !== Number.POSITIVE_INFINITY) as Array<
      [CompassCardinal, number]
    >;

    if (entries.length > 0) {
      entries.sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : tieBreakOrder(a[0], b[0])));
      criticalCardinal = entries[0]![0];
      criticalReason = "lowest_score";
    }
  }

  return {
    snapshots: { norte: north, leste: east, oeste: west, sul: south },
    scores: { norte: scores.norte, leste: scores.leste, oeste: scores.oeste, sul: scores.sul },
    overallScore,
    overallLevel: overallScore == null ? null : getOverallLevel(overallScore),
    criticalCardinal,
    criticalReason,
  };
}

