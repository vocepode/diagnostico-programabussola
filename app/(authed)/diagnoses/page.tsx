import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listDiagnoses } from "@/lib/db/diagnoses";
import { getLatestSnapshotsByDiagnosisIds } from "@/lib/db/snapshots";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const pillars = [
  {
    key: "north",
    title: "NORTE",
    subtitle: "Direção",
    cardinal: "NORTE",
    fillHref: (id: string) => `/diagnoses/${id}/north`,
    dashboardHref: (id: string) => `/diagnoses/${id}/dashboard`,
    pdfHref: (id: string) => `/api/pdf/north/${id}`,
  },
  {
    key: "east",
    title: "LESTE",
    subtitle: "Presença & Comunicação",
    cardinal: "LESTE",
    fillHref: (id: string) => `/diagnoses/${id}/east`,
    dashboardHref: (id: string) => `/diagnoses/${id}/east/dashboard`,
    pdfHref: (id: string) => `/api/pdf/east/${id}`,
  },
  {
    key: "west",
    title: "OESTE",
    subtitle: "Sistema de Vendas",
    cardinal: "OESTE",
    fillHref: (id: string) => `/diagnoses/${id}/west`,
    dashboardHref: (id: string) => `/diagnoses/${id}/west/dashboard`,
    pdfHref: (id: string) => `/api/pdf/west/${id}`,
  },
  {
    key: "south",
    title: "SUL",
    subtitle: "Governo & Sustentação",
    cardinal: "SUL",
    fillHref: (id: string) => `/diagnoses/${id}/south`,
    dashboardHref: (id: string) => `/diagnoses/${id}/south/dashboard`,
    pdfHref: (id: string) => `/api/pdf/south/${id}`,
  },
] as const;

function PillarStatusBadge({
  done,
}: {
  done: boolean;
}) {
  return done ? (
    <span className="inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 px-2 py-0.5 text-[11px] font-medium">
      Finalizado
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200 px-2 py-0.5 text-[11px] font-medium">
      Pendente
    </span>
  );
}

function FinalStatusBadge({
  done,
  doneCount,
}: {
  done: boolean;
  doneCount: number;
}) {
  return done ? (
    <span className="inline-flex items-center rounded-full bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-300/30 px-2 py-0.5 text-[11px] font-medium">
      Pronto
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-white/10 text-white/80 ring-1 ring-white/15 px-2 py-0.5 text-[11px] font-medium">
      Incompleto ({doneCount}/4)
    </span>
  );
}

export default async function DiagnosesPage() {
  await requireUser();
  const diagnoses = await listDiagnoses();
  const snapshotMap = await getLatestSnapshotsByDiagnosisIds(diagnoses.map((d) => d.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Diagnósticos</h1>
          <p className="text-sm text-neutral-600">
            Carta de navegação é o diagnóstico estratégico que traduz o método COMPASS em leitura prática do negócio. Ela mostra, de forma clara e visual, como estão a direção (Norte), a comunicação (Leste), as vendas (Oeste) e a gestão (Sul), revelando onde o negócio está alinhado, onde trava e por quê. A partir dela, fica evidente qual deve ser a prioridade real do ciclo sem improviso, sem achismo.
          </p>
        </div>
        <Link href="/diagnoses/new">
          <Button>Novo diagnóstico</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {diagnoses.map((d) => (
          <Card key={d.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="font-semibold">{d.company_name}</div>
                <div className="text-sm text-neutral-600">
                  Cliente: {d.contact_name} • Mentor: {d.mentor_name} •{" "}
                  {d.program_cycle} •{" "}
                  {d.diagnosis_type === "cycle_review" ? "Revisão de ciclo" : "Inicial"}
                </div>
              </div>
              <div className="text-sm text-neutral-600">{d.status}</div>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="md:col-span-1 rounded-xl bg-neutral-950 text-white p-4">
                  {(() => {
                    const byCardinal = snapshotMap.get(d.id);
                    const doneCount = pillars.reduce(
                      (acc, p) => acc + (byCardinal?.has(p.cardinal) ? 1 : 0),
                      0,
                    );
                    const ready = doneCount === pillars.length;
                    return (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-xs text-white/70">
                            {d.diagnosis_type === "cycle_review" ? "Revisão de ciclo" : "Diagnóstico inicial"}
                          </div>
                          <FinalStatusBadge done={ready} doneCount={doneCount} />
                        </div>
                        <div className="text-lg font-semibold mt-1">Programa Bússola</div>
                        <div className="text-sm text-white/70 mt-1">
                          Rosa dos ventos finalizada
                        </div>
                        <div className="mt-1 text-xs text-white/60">
                          {ready
                            ? "Todos os pilares finalizados."
                            : "Finalize os 4 pilares para liberar o relatório final."}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Link href={`/diagnoses/${d.id}/compass`}>
                            <Button variant="secondary">Acessar</Button>
                          </Link>
                          {ready ? (
                            <Link href={`/api/pdf/compass/${d.id}`}>
                              <Button variant="ghost">Baixar PDF</Button>
                            </Link>
                          ) : (
                            <Button variant="ghost" disabled>
                              Baixar PDF
                            </Button>
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>

                <div className="md:col-span-2 grid gap-3 sm:grid-cols-2">
                  {pillars.map((p) => (
                    <div
                      key={p.key}
                      className="rounded-xl ring-1 ring-neutral-200 bg-white p-4"
                    >
                      {(() => {
                        const snap = snapshotMap.get(d.id)?.get(p.cardinal) ?? null;
                        const done = Boolean(snap);
                        return (
                          <>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-xs text-neutral-500">{p.subtitle}</div>
                                <div className="flex items-center gap-2">
                                  <div className="text-base font-semibold">{p.title}</div>
                                  <PillarStatusBadge done={done} />
                                </div>
                                <div className="mt-1 text-xs text-neutral-500">
                                  {done ? (
                                    <>
                                      Score{" "}
                                      <span className="font-medium text-neutral-900">
                                        {snap!.north_score}
                                      </span>{" "}
                                      • Nível{" "}
                                      <span className="font-medium text-neutral-900">
                                        {snap!.level}
                                      </span>
                                    </>
                                  ) : (
                                    "Finalize para salvar o snapshot e habilitar o PDF."
                                  )}
                                </div>
                              </div>
                              {done ? (
                                <Link href={p.pdfHref(d.id)}>
                                  <Button size="sm" variant="ghost">
                                    PDF
                                  </Button>
                                </Link>
                              ) : (
                                <Button size="sm" variant="ghost" disabled>
                                  PDF
                                </Button>
                              )}
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Link href={p.fillHref(d.id)}>
                                <Button size="sm" variant="secondary">
                                  Preencher
                                </Button>
                              </Link>
                              <Link href={p.dashboardHref(d.id)}>
                                <Button size="sm" variant="ghost">
                                  Dashboard
                                </Button>
                              </Link>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {diagnoses.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-neutral-600">
              Nenhum diagnóstico ainda. Clique em “Novo diagnóstico”.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

