import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDiagnosisById } from "@/lib/db/diagnoses";
import { loadCompassEastTemplate } from "@/lib/diagnostic/template";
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

async function saveEastAnswers(diagnosisId: string, formData: FormData) {
  "use server";

  await requireUser();
  const template = await loadCompassEastTemplate();

  for (const lateral of template.diagnostic.cardinal.laterals) {
    for (const q of lateral.questions) {
      const raw = formData.get(q.id);
      if (raw == null) continue;
      const rawStr = String(raw);

      let answerValue: AnswerValue;
      let scoreComputed: number | null = null;

      if (q.type === "open") {
        answerValue = { type: "open", value: rawStr };
        scoreComputed = null;
      } else {
        answerValue = { type: "single_choice", value: rawStr };
        const opts = (q.options ?? []) as Array<{ label: string; score: number }>;
        scoreComputed = scoreFromExplicitOptions({ value: rawStr, options: opts });
      }

      await upsertAnswer({
        diagnosisId,
        questionId: q.id,
        value: answerValue,
        scoreComputed,
      });
    }
  }

  redirect(`/diagnoses/${diagnosisId}/east?saved=1`);
}

export default async function EastWizardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id: diagnosisId } = await params;

  const [template, answers, diagnosis] = await Promise.all([
    loadCompassEastTemplate(),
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
            Carta de Navegação — Leste | Presença & Comunicação
            {headerSub ? ` | ${headerSub}` : ""}
          </h1>
        </div>
        <form action={`/diagnoses/${diagnosisId}/east/dashboard`}>
          <Button variant="secondary" type="submit">
            Ir para dashboard
          </Button>
        </form>
      </div>

      <form action={saveEastAnswers.bind(null, diagnosisId)} className="space-y-4">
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
                  question={
                    q.type === "single_choice"
                      ? {
                          id: q.id,
                          text: q.text,
                          type: q.type,
                          options: (q.options ?? []) as Array<{ label: string; score: number }>,
                        }
                      : { id: q.id, text: q.text, type: "open" }
                  }
                  defaultValue={answerMap.get(q.id)}
                />
              ))}
            </CardContent>
          </Card>
        ))}

        <div className="flex items-center gap-3">
          <Button type="submit">Salvar</Button>
          <div className="text-sm text-neutral-600">
            Dica: seed do template (POST em `/api/admin/seed-template-east`) se ainda não rodou.
          </div>
        </div>
      </form>
    </div>
  );
}

