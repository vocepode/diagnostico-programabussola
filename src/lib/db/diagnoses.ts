import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type DiagnosisRow = {
  id: string;
  company_name: string;
  brand_name: string | null;
  contact_name: string;
  mentor_name: string;
  program_cycle: string;
  diagnosis_type: "initial" | "cycle_review";
  diagnosis_date: string;
  notes: string | null;
  status: "draft" | "in_progress" | "completed";
  created_at: string;
  updated_at: string;
};

export async function listDiagnoses(): Promise<DiagnosisRow[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("diagnosis")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as DiagnosisRow[];
}

export async function getDiagnosisById(diagnosisId: string): Promise<DiagnosisRow | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("diagnosis")
    .select("*")
    .eq("id", diagnosisId)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as DiagnosisRow | null;
}

