import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getDiagnosisById } from "@/lib/db/diagnoses";
import { getAnswersByDiagnosisId } from "@/lib/db/answers";
import { loadCompassAggregate } from "@/lib/diagnostic/compassAggregate";
import { computeOrientation } from "@/lib/orientations/engine";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NorthRadar } from "@/components/charts/NorthRadar";

export const dynamic = "force-dynamic";

function cardinalLabel(c: string) {
  if (c === "NORTE") return "NORTE (Direção)";
  if (c === "LESTE") return "LESTE (Presença & Comunicação)";
  if (c === "OESTE") return "OESTE (Sistema de Vendas)";
  if (c === "SUL") return "SUL (Governo & Sustentação)";
  return c;
}

function cardinalSlug(c: string) {
  if (c === "NORTE") return "north";
  if (c === "LESTE") return "east";
  if (c === "OESTE") return "west";
  if (c === "SUL") return "south";
  return c.toLowerCase();
}

export default async function CompassDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  noStore();
  await requireUser();
  const { id: diagnosisId } = await params;

  const [diagnosis, aggregate, answers] = await Promise.all([
    getDiagnosisById(diagnosisId),
    loadCompassAggregate(diagnosisId),
    getAnswersByDiagnosisId(diagnosisId),
  ]);

  if (!diagnosis) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Diagnóstico não encontrado</h1>
      </div>
    );
  }

  const orientation = computeOrientation({ diagnosis, aggregate, answers });

  // Ordem cardinal fixa (Rosa dos Ventos do COMPASS):
  // NORTE topo (12h), LESTE direita (3h), SUL baixo (6h), OESTE esquerda (9h)
  const radarData = [
    { label: "NORTE", score: aggregate.scores.norte ?? 0 },
    { label: "LESTE", score: aggregate.scores.leste ?? 0 },
    { label: "SUL", score: aggregate.scores.sul ?? 0 },
    { label: "OESTE", score: aggregate.scores.oeste ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Rosa dos Ventos — Diagnóstico Geral</h1>
          <p className="text-sm text-neutral-600">
            {diagnosis.company_name} • {diagnosis.program_cycle} •{" "}
            {diagnosis.diagnosis_type === "cycle_review" ? "Revisão de ciclo" : "Inicial"}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/api/pdf/compass/${diagnosisId}`}>
            <Button variant="secondary">Baixar PDF Geral</Button>
          </Link>
          <Link href={`/pdf/compass/${diagnosisId}`}>
            <Button variant="ghost">Pré-visualizar PDF</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader className="space-y-1">
            <div className="text-sm text-neutral-600">Score geral</div>
            <div className="text-3xl font-semibold">{aggregate.overallScore ?? "—"}</div>
            <div className="text-sm text-neutral-600">
              Nível:{" "}
              <span className="font-medium text-neutral-900">
                {aggregate.overallLevel?.label ?? "—"}
              </span>
            </div>
            <div className="text-sm text-neutral-600">
              Cardeal crítico:{" "}
              <span className="font-medium text-neutral-900">
                {aggregate.criticalCardinal ? cardinalLabel(aggregate.criticalCardinal) : "—"}
              </span>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-neutral-600">
            {aggregate.overallScore == null
              ? "Finalize os 4 cardeais para gerar o score geral."
              : "Score geral normalizado (0–100) a partir dos 4 cardeais."}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="font-semibold">Rosa dos Ventos (0–100)</CardHeader>
          <CardContent>
            <NorthRadar
              data={radarData}
              compactLabels
              fixedSize={{ width: 560, height: 320 }}
              startAngle={90}
              endAngle={-270}
              axisOrder={["NORTE", "LESTE", "SUL", "OESTE"]}
            />
            <div className="mt-2 text-xs text-neutral-500">
              Radar com os 4 cardeais. Valores vêm dos snapshots após “Finalizar” cada cardeal.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="font-semibold">Scores por cardeal</CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {([
            ["NORTE", aggregate.snapshots.norte],
            ["LESTE", aggregate.snapshots.leste],
            ["OESTE", aggregate.snapshots.oeste],
            ["SUL", aggregate.snapshots.sul],
          ] as const).map(([cardinal, snap]) => (
            <div key={cardinal} className="rounded-lg ring-1 ring-neutral-200 bg-white p-4">
              <div className="text-sm text-neutral-600">{cardinalLabel(cardinal)}</div>
              <div className="text-2xl font-semibold">{snap?.north_score ?? "—"}</div>
              <div className="text-xs text-neutral-500">Nível: {snap?.level ?? "—"}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={
                    cardinal === "NORTE"
                      ? `/diagnoses/${diagnosisId}/dashboard`
                      : `/diagnoses/${diagnosisId}/${cardinalSlug(cardinal)}/dashboard`
                  }
                >
                  <Button size="sm" variant="ghost">
                    Dashboard
                  </Button>
                </Link>
                <Link href={`/pdf/${cardinalSlug(cardinal)}/${diagnosisId}`}>
                  <Button size="sm" variant="ghost">
                    PDF
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold">Orientação estratégica do ciclo</div>
          <div className="text-sm text-neutral-600">
            Data do diagnóstico: {diagnosis.diagnosis_date} • Mentor: {diagnosis.mentor_name}
          </div>
        </div>

        {!orientation ? (
          <Card>
            <CardContent className="py-8 text-sm text-neutral-600">
              Finalize os 4 cardeais para gerar a orientação do ciclo.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="space-y-1">
              <div className="text-sm text-neutral-600">
                {(() => {
                  const m = orientation.title.match(/ORIENTAÇÃO \d+ —\s*(.+)/i);
                  const analise = m
                    ? m[1].replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
                    : orientation.title;
                  return <>Análise: {analise}</>;
                })()}
              </div>
              <div className="text-xl font-semibold">{orientation.title}</div>
              <div className="text-sm text-neutral-600">
                Empresa: <span className="font-medium text-neutral-900">{diagnosis.company_name}</span>{" "}
                • Ciclo:{" "}
                <span className="font-medium text-neutral-900">{diagnosis.program_cycle}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {orientation.sections.map((s) => (
                <div key={s.heading} className="space-y-2">
                  <div className="font-semibold">{s.heading}</div>
                  <div className="space-y-2 text-sm text-neutral-700">
                    {s.body.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
              {orientation.cycleRule ? (
                <div className="rounded-lg bg-neutral-50 ring-1 ring-neutral-200 p-4 text-sm text-neutral-800">
                  {orientation.cycleRule}
                </div>
              ) : null}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

