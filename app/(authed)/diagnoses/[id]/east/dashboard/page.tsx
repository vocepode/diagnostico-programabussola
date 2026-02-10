import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDiagnosisById } from "@/lib/db/diagnoses";
import { loadCompassEastTemplate } from "@/lib/diagnostic/template";
import { getAnswersByDiagnosisId } from "@/lib/db/answers";
import { computeEastScores } from "@/lib/scoring/east";
import { computeEastRedFlags } from "@/lib/redFlags/east";
import { insertSnapshot } from "@/lib/db/snapshots";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NorthRadar } from "@/components/charts/NorthRadar";
import { RedFlagList } from "@/components/redflags/RedFlagList";

async function finalizeEast(diagnosisId: string) {
  "use server";
  await requireUser();

  const template = await loadCompassEastTemplate();
  const answers = await getAnswersByDiagnosisId(diagnosisId);
  const scores = computeEastScores({ template, answers });
  const redFlags = computeEastRedFlags({ template, answers });

  await insertSnapshot({
    diagnosisId,
    cardinal: "LESTE",
    lateralScores: scores.lateralScores,
    score: scores.score,
    level: scores.level?.label ?? "—",
    redFlags,
    recommendations: [],
  });

  redirect("/diagnoses");
}

export default async function EastDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id: diagnosisId } = await params;

  const diagnosis = await getDiagnosisById(diagnosisId);
  const template = await loadCompassEastTemplate();
  const answers = await getAnswersByDiagnosisId(diagnosisId);
  const scores = computeEastScores({ template, answers });
  const redFlags = computeEastRedFlags({ template, answers });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Dashboard — LESTE</h1>
          <p className="text-sm text-neutral-600">Presença & Comunicação</p>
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
          <Link href={`/diagnoses/${diagnosisId}/east`}>
            <Button variant="secondary">Voltar ao wizard</Button>
          </Link>
          <form action={finalizeEast.bind(null, diagnosisId)}>
            <Button type="submit">Finalizar LESTE</Button>
          </form>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader className="space-y-1">
            <div className="text-sm text-neutral-600">Score LESTE</div>
            <div className="text-3xl font-semibold">{scores.score}</div>
            <div className="text-sm text-neutral-600">
              Nível:{" "}
              <span className="font-medium text-neutral-900">
                {scores.level?.label ?? "—"}
              </span>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-neutral-600">
            {scores.level?.description ?? "Finalize para gerar snapshot."}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="font-semibold">Radar por colateral</CardHeader>
          <CardContent>
            <NorthRadar
              data={scores.lateralScores.map((ls) => ({
                label: ls.lateralName,
                score: ls.percent,
              }))}
            />
            <div className="mt-2 text-xs text-neutral-500">
              Radar normalizado (0–100%) por colateral.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="font-semibold">Colaterais</CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scores.lateralScores.map((ls) => (
            <div key={ls.lateralId} className="rounded-lg ring-1 ring-neutral-200 bg-white p-4">
              <div className="text-sm text-neutral-600">{ls.lateralName}</div>
              <div className="text-2xl font-semibold">
                {ls.percent}%
              </div>
              <div className="text-xs text-neutral-500">
                Peso {ls.weight} • média {ls.avgPoints}/10
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="text-lg font-semibold">Red flags</div>
        <RedFlagList items={redFlags} />
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-neutral-600">
          Para gerar o PDF do LESTE, finalize e use `/api/pdf/east/{diagnosisId}`.
        </div>
        <div className="flex gap-2">
          <Link href={`/pdf/east/${diagnosisId}`}>
            <Button variant="ghost">Pré-visualizar PDF</Button>
          </Link>
          <Link href={`/api/pdf/east/${diagnosisId}`}>
            <Button variant="secondary">Baixar PDF</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

