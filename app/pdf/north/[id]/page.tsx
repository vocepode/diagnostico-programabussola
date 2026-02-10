import { requireUser } from "@/lib/auth";
import { getDiagnosisById } from "@/lib/db/diagnoses";
import { loadCompassNorthTemplate } from "@/lib/diagnostic/template";
import { getAnswersByDiagnosisId } from "@/lib/db/answers";
import { computeScores } from "@/lib/scoring/engine";
import { computeNorthRedFlags } from "@/lib/redFlags/north";
import { computeNorthRecommendations } from "@/lib/recommendations/north";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { NorthRadar } from "@/components/charts/NorthRadar";

export default async function PdfNorthPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id: diagnosisId } = await params;

  const diagnosis = await getDiagnosisById(diagnosisId);
  const template = await loadCompassNorthTemplate();
  const answers = await getAnswersByDiagnosisId(diagnosisId);
  const scores = computeScores({ template, answers });
  const redFlags = computeNorthRedFlags({ template, answers });
  const recommendations = computeNorthRecommendations({
    lateralScores: scores.lateralScores,
    redFlags,
  });

  const answerMap = new Map(
    answers.map((a) => [
      a.question_id,
      (a.value as { value?: string } | null)?.value ?? "",
    ]),
  );

  return (
    <main className="bg-white text-neutral-950">
      {/* Página 1 */}
      <section className="mx-auto max-w-4xl p-10">
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="text-sm text-neutral-600">VocêPode • Programa Bússola</div>
            <h1 className="text-2xl font-semibold mt-1">Carta de Navegação — NORTE</h1>
            <p className="text-sm text-neutral-600 mt-1">
              Diagnóstico executivo •{" "}
              {diagnosis
                ? `Empresa: ${diagnosis.company_name} • Mentor: ${diagnosis.mentor_name} • Ciclo: ${diagnosis.program_cycle}`
                : `ID ${diagnosisId}`}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-neutral-600">Score</div>
            <div className="text-4xl font-semibold">{scores.northScore}</div>
            <div className="text-sm text-neutral-600">
              Nível:{" "}
              <span className="font-medium text-neutral-900">
                {scores.level?.label ?? "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6">
          <Card>
            <CardHeader className="font-semibold">Radar (colaterais)</CardHeader>
            <CardContent>
              <NorthRadar
                data={scores.lateralScores.map((ls) => ({
                  label: ls.lateralName,
                  score: ls.score,
                }))}
                heightClass="h-96"
                compactLabels
                fixedSize={{ width: 520, height: 340 }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="font-semibold">Próximos passos (curto)</CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm">
                {(recommendations.length
                  ? recommendations
                  : ["Preencha o diagnóstico para gerar recomendações."]).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="font-semibold">3 forças</CardHeader>
            <CardContent className="text-sm text-neutral-700">
              <ol className="list-decimal pl-5 space-y-1">
                {scores.lateralScores
                  .slice()
                  .sort((a, b) => b.score - a.score)
                  .slice(0, 3)
                  .map((ls) => (
                    <li key={ls.lateralId}>
                      {ls.lateralName} ({ls.score})
                    </li>
                  ))}
              </ol>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="font-semibold">3 alertas</CardHeader>
            <CardContent className="text-sm text-neutral-700">
              {redFlags.length === 0 ? (
                <div className="text-neutral-600">Nenhuma red flag detectada.</div>
              ) : (
                <ol className="list-decimal pl-5 space-y-1">
                  {redFlags.slice(0, 3).map((rf) => (
                    <li key={rf.id}>{rf.title}</li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Página 2 */}
      <section className="mx-auto max-w-4xl p-10 border-t border-neutral-200">
        <h2 className="text-xl font-semibold">Respostas (NORTE)</h2>
        <p className="text-sm text-neutral-600 mt-1">
          Leitura por colateral — respostas compactas
        </p>

        <div className="mt-6 space-y-6">
          {template.diagnostic.cardinal.laterals.map((lateral) => {
            const ls = scores.lateralScores.find((x) => x.lateralId === lateral.id);
            const relatedFlags = redFlags.filter((rf) =>
              lateral.questions.some((q) => q.id === rf.questionId),
            );

            return (
              <Card key={lateral.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold">{lateral.name}</div>
                    <div className="text-sm text-neutral-600">Peso {lateral.weight}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-neutral-600">Score</div>
                    <div className="text-2xl font-semibold">{ls?.score ?? 0}</div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  {relatedFlags.length > 0 && (
                    <div className="rounded-md bg-neutral-50 ring-1 ring-neutral-200 p-3">
                      <div className="font-medium">Red flags relacionadas</div>
                      <ul className="list-disc pl-5 mt-2 space-y-1">
                        {relatedFlags.map((rf) => (
                          <li key={rf.id}>
                            <span className="font-medium">{rf.title}:</span> {rf.firstFix}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-3">
                    {lateral.questions.map((q) => (
                      <div key={q.id} className="rounded-md ring-1 ring-neutral-200 p-3">
                        <div className="font-medium">{q.text}</div>
                        <div className="text-neutral-700 mt-1">
                          {answerMap.get(q.id) || <span className="text-neutral-500">—</span>}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs text-neutral-500">
                    Observação do mentor: (campo opcional — futuro)
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </main>
  );
}

