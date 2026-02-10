import { requireUser } from "@/lib/auth";
import { getDiagnosisById } from "@/lib/db/diagnoses";
import { getAnswersByDiagnosisId } from "@/lib/db/answers";
import { loadCompassAggregate } from "@/lib/diagnostic/compassAggregate";
import { computeOrientation } from "@/lib/orientations/engine";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { NorthRadar } from "@/components/charts/NorthRadar";

function cardinalLabel(c: string) {
  if (c === "NORTE") return "NORTE (Direção)";
  if (c === "LESTE") return "LESTE (Presença & Comunicação)";
  if (c === "OESTE") return "OESTE (Sistema de Vendas)";
  if (c === "SUL") return "SUL (Governo & Sustentação)";
  return c;
}

export default async function PdfCompassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id: diagnosisId } = await params;

  const [diagnosis, aggregate, answers] = await Promise.all([
    getDiagnosisById(diagnosisId),
    loadCompassAggregate(diagnosisId),
    getAnswersByDiagnosisId(diagnosisId),
  ]);

  if (!diagnosis) {
    return (
      <main className="bg-white text-neutral-950">
        <section className="mx-auto max-w-4xl p-10">
          <h1 className="text-2xl font-semibold">Diagnóstico não encontrado</h1>
          <p className="text-sm text-neutral-600 mt-2">ID {diagnosisId}</p>
        </section>
      </main>
    );
  }

  const orientation = computeOrientation({ diagnosis, aggregate, answers });
  const radarData = [
    { label: "NORTE", score: aggregate.scores.norte ?? 0 },
    { label: "LESTE", score: aggregate.scores.leste ?? 0 },
    { label: "SUL", score: aggregate.scores.sul ?? 0 },
    { label: "OESTE", score: aggregate.scores.oeste ?? 0 },
  ];

  return (
    <main className="bg-white text-neutral-950">
      {/* Página 1 */}
      <section className="mx-auto max-w-4xl p-10">
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="text-sm text-neutral-600">VocêPode • Programa Bússola</div>
            <h1 className="text-2xl font-semibold mt-1">Carta de Navegação — Diagnóstico Geral</h1>
            <p className="text-sm text-neutral-600 mt-1">
              Empresa: {diagnosis.company_name} • Mentor: {diagnosis.mentor_name}
            </p>
            <p className="text-sm text-neutral-600 mt-1">
              Ciclo: {diagnosis.program_cycle} • Tipo:{" "}
              {diagnosis.diagnosis_type === "cycle_review" ? "Revisão de ciclo" : "Inicial"} • Data:{" "}
              {diagnosis.diagnosis_date}
            </p>
            <p className="text-xs text-neutral-500 mt-2">ID {diagnosisId}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-neutral-600">Score geral</div>
            <div className="text-4xl font-semibold">{aggregate.overallScore ?? "—"}</div>
            <div className="text-sm text-neutral-600">
              Nível:{" "}
              <span className="font-medium text-neutral-900">
                {aggregate.overallLevel?.label ?? "—"}
              </span>
            </div>
            <div className="text-sm text-neutral-600 mt-1">
              Cardeal crítico:{" "}
              <span className="font-medium text-neutral-900">
                {aggregate.criticalCardinal ? cardinalLabel(aggregate.criticalCardinal) : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6">
          <Card>
            <CardHeader className="font-semibold">Rosa dos Ventos (4 cardeais)</CardHeader>
            <CardContent>
              <NorthRadar
                data={radarData}
                heightClass="h-96"
                compactLabels
                fixedSize={{ width: 520, height: 340 }}
                startAngle={90}
                endAngle={-270}
                axisOrder={["NORTE", "LESTE", "SUL", "OESTE"]}
              />
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader className="font-semibold">Scores por cardeal</CardHeader>
              <CardContent className="text-sm text-neutral-700">
                <ul className="space-y-2">
                  <li>
                    <span className="font-medium">NORTE:</span>{" "}
                    {aggregate.scores.norte ?? "—"}
                  </li>
                  <li>
                    <span className="font-medium">LESTE:</span>{" "}
                    {aggregate.scores.leste ?? "—"}
                  </li>
                  <li>
                    <span className="font-medium">OESTE:</span>{" "}
                    {aggregate.scores.oeste ?? "—"}
                  </li>
                  <li>
                    <span className="font-medium">SUL:</span> {aggregate.scores.sul ?? "—"}
                  </li>
                </ul>
                <div className="mt-4 text-xs text-neutral-500">
                  Observação: scores do geral dependem do snapshot após “Finalizar” em cada cardeal.
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="font-semibold">Orientação do ciclo</CardHeader>
              <CardContent className="text-sm text-neutral-700">
                {!orientation ? (
                  <div className="text-neutral-600">
                    Finalize os 4 cardeais para gerar a orientação.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="font-semibold">{orientation.title}</div>
                    {orientation.cycleRule ? (
                      <div className="rounded-md bg-neutral-50 ring-1 ring-neutral-200 p-3 text-sm">
                        {orientation.cycleRule}
                      </div>
                    ) : null}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Página 2 */}
      <section className="mx-auto max-w-4xl p-10 border-t border-neutral-200">
        <h2 className="text-xl font-semibold">Orientação estratégica (texto completo)</h2>
        <p className="text-sm text-neutral-600 mt-1">
          Output direto ao cliente • contextual e orientado a foco
        </p>

        <div className="mt-6">
          {!orientation ? (
            <Card>
              <CardContent className="py-10 text-sm text-neutral-600">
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
                <div className="text-2xl font-semibold">{orientation.title}</div>
                <div className="text-sm text-neutral-600">
                  Data do Diagnóstico: {diagnosis.diagnosis_date} • Empresa: {diagnosis.company_name} • Mentor:{" "}
                  {diagnosis.mentor_name} • Ciclo Avaliado: {diagnosis.program_cycle}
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
                  <div className="rounded-md bg-neutral-50 ring-1 ring-neutral-200 p-3 text-sm text-neutral-800">
                    {orientation.cycleRule}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </main>
  );
}

