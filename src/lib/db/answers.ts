import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { AnswerValue } from "@/lib/diagnostic/types";

export type AnswerRow = {
  id: string;
  diagnosis_id: string;
  question_id: string;
  value: unknown;
  score_computed: number | null;
  created_at: string;
};

export async function getAnswersByDiagnosisId(diagnosisId: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("answer")
    .select("*")
    .eq("diagnosis_id", diagnosisId);
  if (error) throw error;
  return (data ?? []) as AnswerRow[];
}

export async function upsertAnswer({
  diagnosisId,
  questionId,
  value,
  scoreComputed,
}: {
  diagnosisId: string;
  questionId: string;
  value: AnswerValue;
  scoreComputed: number | null;
}) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("answer")
    .upsert(
      {
        diagnosis_id: diagnosisId,
        question_id: questionId,
        value,
        score_computed: scoreComputed,
      },
      { onConflict: "diagnosis_id,question_id" },
    )
    .select("*")
    .single();
  if (error) throw error;
  return data as AnswerRow;
}

