import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type QuestionTemplateRow = {
  id: string;
  name: string;
  method: string;
  version: string;
  json: unknown;
  created_at: string;
  updated_at: string;
};

export async function getTemplateByMethodVersion(method: string, version: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("question_template")
    .select("*")
    .eq("method", method)
    .eq("version", version)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as QuestionTemplateRow | null;
}

export async function upsertTemplate({
  name,
  method,
  version,
  json,
}: {
  name: string;
  method: string;
  version: string;
  json: unknown;
}) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("question_template")
    .upsert(
      {
        name,
        method,
        version,
        json,
      },
      { onConflict: "method,version" },
    )
    .select("*")
    .single();
  if (error) throw error;
  return data as QuestionTemplateRow;
}

