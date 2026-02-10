import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDiagnosisById } from "@/lib/db/diagnoses";
import { loadCompassSouthTemplate } from "@/lib/diagnostic/template";
import { getAnswersByDiagnosisId, upsertAnswer } from "@/lib/db/answers";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QuestionRenderer } from "@/components/questions/QuestionRenderer";
import type { AnswerValue } from "@/lib/diagnostic/types";

function scoreFromExplicitOptions({
  value,
  options,
}: {
  value: string;
  options: Array<{ label: string; score: number }>;
}) {
  const found = options.find((o) => o.label === value);
  return found ? found.score : 0;
}

async function saveSouthAnswers(diagnosisId: string, formData: FormData) {
  "use server";

  await requireUser();
  const template = await loadCompassSouthTemplate();

  for (const lateral of template.diagnostic.cardinal.laterals) {
    for (const q of lateral.questions) {
      const raw = formData.get(q.id);
      if (raw == null) continue;
      const rawStr = String(raw);

      const answerValue: AnswerValue = { type: "single_choice", value: rawStr };
      const opts = (q.options ?? []) as Array<{ label: string; score: number }>;
      const scoreComputed = scoreFromExplicitOptions({ value: rawStr, options: opts });

      await upsertAnswer({
        diagnosisId,
        questionId: q.id,
        value: answerValue,
        scoreComputed,
      });
    }
  }

  redirect(`/diagnoses/${diagnosisId}/south?saved=1`);
}

export default async function SouthWizardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id: diagnosisId } = await params;

  const [template, answers, diagnosis] = await Promise.all([
    loadCompassSouthTemplate(),
    getAnswersByDiagnosisId(diagnosisId),
    getDiagnosisById(diagnosisId),
  ]);
  const answerMap = new Map(
    answers.map((a) => [
      a.question_id,
      (a.value as { value?: string } | null)?.value ?? "",
    ]),
  );
  const headerSub = diagnosis
    ? `${diagnosis.contact_name} - ${diagnosis.company_name} • ${diagnosis.program_cycle}`
    : "";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">
            Carta de Navegação — Sul | Governo & Sustentação
            {headerSub ? ` | ${headerSub}` : ""}
          </h1>
        </div>
        <form action={`/diagnoses/${diagnosisId}/south/dashboard`}>
          <Button variant="secondary" type="submit">
            Ir para dashboard
          </Button>
        </form>
      </div>

      <form action={saveSouthAnswers.bind(null, diagnosisId)} className="space-y-4">
        {template.diagnostic.cardinal.laterals.map((lateral) => (
          <Card key={lateral.id}>
            <CardHeader className="space-y-1">
              <div className="font-semibold">{lateral.name}</div>
              <div className="text-sm text-neutral-600">Peso: {lateral.weight}</div>
            </CardHeader>
            <CardContent className="space-y-5">
              {lateral.questions.map((q) => (
                <QuestionRenderer
                  key={q.id}
                  question={{
                    id: q.id,
                    text: q.text,
                    type: "single_choice",
                    options: (q.options ?? []) as Array<{ label: string; score: number }>,
                  }}
                  defaultValue={answerMap.get(q.id)}
                />
              ))}
            </CardContent>
          </Card>
        ))}

        <div className="flex items-center gap-3">
          <Button type="submit">Salvar</Button>
          <div className="text-sm text-neutral-600">
            Dica: seed do template (POST em `/api/admin/seed-template-south`) se ainda não rodou.
          </div>
        </div>
      </form>
    </div>
  );
}

