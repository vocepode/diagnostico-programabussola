import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDiagnosisById } from "@/lib/db/diagnoses";
import { loadCompassNorthTemplate } from "@/lib/diagnostic/template";
import { getAnswersByDiagnosisId } from "@/lib/db/answers";
import { computeScores } from "@/lib/scoring/engine";
import { computeNorthRedFlags } from "@/lib/redFlags/north";
import { computeNorthRecommendations } from "@/lib/recommendations/north";
import { upsertNorthSnapshot } from "@/lib/db/snapshots";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NorthRadar } from "@/components/charts/NorthRadar";
import { RedFlagList } from "@/components/redflags/RedFlagList";

async function finalizeNorth(diagnosisId: string) {
  "use server";

  await requireUser();
  const template = await loadCompassNorthTemplate();
  const answers = await getAnswersByDiagnosisId(diagnosisId);

  const scores = computeScores({ template, answers });
  const redFlags = computeNorthRedFlags({ template, answers });
  const recommendations = computeNorthRecommendations({
    lateralScores: scores.lateralScores,
    redFlags,
  });

  await upsertNorthSnapshot({
    diagnosisId,
    lateralScores: scores.lateralScores,
    northScore: scores.northScore,
    level: scores.level?.label ?? "—",
    redFlags,
    recommendations,
  });

  redirect("/diagnoses");
}

export default async function NorthDashboardPage({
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

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Dashboard — NORTE</h1>
          <p className="text-sm text-neutral-600">
            Score geral, colaterais, red flags e próximos passos
          </p>
          {diagnosis ? (
            <p className="text-sm text-neutral-600 mt-1">
              {diagnosis.company_name} • {diagnosis.contact_name} • {diagnosis.program_cycle}
            </p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Link href={`/diagnoses/${diagnosisId}/compass`}>
            <Button variant="ghost">Diagnóstico final</Button>
          </Link>
          <Link href={`/diagnoses/${diagnosisId}/north`}>
            <Button variant="secondary">Voltar ao wizard</Button>
          </Link>
          <form action={finalizeNorth.bind(null, diagnosisId)}>
            <Button type="submit">Finalizar NORTE</Button>
          </form>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader className="space-y-1">
            <div className="text-sm text-neutral-600">Score NORTE</div>
            <div className="text-3xl font-semibold">{scores.northScore}</div>
            <div className="text-sm text-neutral-600">
              Nível:{" "}
              <span className="font-medium text-neutral-900">
                {scores.level?.label ?? "—"}
              </span>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-neutral-600">
            {scores.level?.description ?? "Finalize para gerar snapshot e PDF."}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="font-semibold">Radar por colateral</CardHeader>
          <CardContent>
            <NorthRadar
              data={scores.lateralScores.map((ls) => ({
                label: ls.lateralName,
                score: ls.score,
              }))}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="font-semibold">Colaterais</CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scores.lateralScores.map((ls) => (
            <div
              key={ls.lateralId}
              className="rounded-lg ring-1 ring-neutral-200 bg-white p-4"
            >
              <div className="text-sm text-neutral-600">{ls.lateralName}</div>
              <div className="text-2xl font-semibold">{ls.score}</div>
              <div className="text-xs text-neutral-500">Peso {ls.weight}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="text-lg font-semibold">Red flags</div>
          <RedFlagList items={redFlags} />
        </div>
        <div className="space-y-3">
          <div className="text-lg font-semibold">Próximos passos (MVP)</div>
          <Card>
            <CardContent className="py-5">
              <ul className="list-disc pl-5 space-y-2 text-sm">
                {recommendations.length === 0 ? (
                  <li className="text-neutral-600">
                    Preencha o wizard para gerar recomendações.
                  </li>
                ) : (
                  recommendations.map((r) => <li key={r}>{r}</li>)
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-neutral-600">
          Para gerar o PDF do NORTE, finalize e use `/api/pdf/north/{diagnosisId}`.
        </div>
        <div className="flex gap-2">
          <Link href={`/pdf/north/${diagnosisId}`}>
            <Button variant="ghost">Pré-visualizar PDF</Button>
          </Link>
          <Link href={`/api/pdf/north/${diagnosisId}`}>
            <Button variant="secondary">Baixar PDF</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

