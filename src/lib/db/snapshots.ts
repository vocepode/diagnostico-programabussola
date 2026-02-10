import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type ScoreSnapshotRow = {
  id: string;
  diagnosis_id: string;
  cardinal: string;
  lateral_scores: unknown;
  north_score: number;
  level: string;
  red_flags: unknown;
  recommendations: unknown;
  generated_at: string;
};

export async function insertSnapshot({
  diagnosisId,
  cardinal,
  lateralScores,
  score,
  level,
  redFlags,
  recommendations,
}: {
  diagnosisId: string;
  cardinal: string;
  lateralScores: unknown;
  score: number;
  level: string;
  redFlags: unknown;
  recommendations: unknown;
}) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("score_snapshot")
    .insert({
      diagnosis_id: diagnosisId,
      cardinal,
      lateral_scores: lateralScores,
      north_score: score,
      level,
      red_flags: redFlags,
      recommendations,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as ScoreSnapshotRow;
}

export async function upsertNorthSnapshot(args: {
  diagnosisId: string;
  lateralScores: unknown;
  northScore: number;
  level: string;
  redFlags: unknown;
  recommendations: unknown;
}) {
  return insertSnapshot({
    diagnosisId: args.diagnosisId,
    cardinal: "NORTE",
    lateralScores: args.lateralScores,
    score: args.northScore,
    level: args.level,
    redFlags: args.redFlags,
    recommendations: args.recommendations,
  });
}

export async function getLatestSnapshot({
  diagnosisId,
  cardinal,
}: {
  diagnosisId: string;
  cardinal: string;
}) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("score_snapshot")
    .select("*")
    .eq("diagnosis_id", diagnosisId)
    .eq("cardinal", cardinal)
    .order("generated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as ScoreSnapshotRow | null;
}

export async function getLatestNorthSnapshot(diagnosisId: string) {
  return getLatestSnapshot({ diagnosisId, cardinal: "NORTE" });
}

export async function getLatestSnapshotsByDiagnosisIds(diagnosisIds: string[]) {
  const ids = Array.from(new Set(diagnosisIds)).filter(Boolean);
  if (ids.length === 0) return new Map<string, Map<string, ScoreSnapshotRow>>();

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("score_snapshot")
    .select("*")
    .in("diagnosis_id", ids)
    .order("generated_at", { ascending: false });
  if (error) throw error;

  const map = new Map<string, Map<string, ScoreSnapshotRow>>();
  for (const row of (data ?? []) as ScoreSnapshotRow[]) {
    let byCardinal = map.get(row.diagnosis_id);
    if (!byCardinal) {
      byCardinal = new Map<string, ScoreSnapshotRow>();
      map.set(row.diagnosis_id, byCardinal);
    }
    // Como está ordenado desc, o primeiro que aparecer por cardinal é o mais recente.
    if (!byCardinal.has(row.cardinal)) {
      byCardinal.set(row.cardinal, row);
    }
  }
  return map;
}

