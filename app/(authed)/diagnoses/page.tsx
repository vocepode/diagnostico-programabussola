import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listDiagnoses } from "@/lib/db/diagnoses";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function DiagnosesPage() {
  await requireUser();
  const diagnoses = await listDiagnoses();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Diagnósticos</h1>
          <p className="text-sm text-neutral-600">
            Carta de Navegação — NORTE (Direção), LESTE (Presença & Comunicação), OESTE (Vendas) e SUL (Governo & Sustentação)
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
            <CardContent className="flex gap-3">
              <Link href={`/diagnoses/${d.id}/compass`}>
                <Button>Geral (Rosa dos Ventos)</Button>
              </Link>
              <Link href={`/api/pdf/compass/${d.id}`}>
                <Button variant="ghost">PDF Geral</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/north`}>
                <Button variant="secondary">Preencher NORTE</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/dashboard`}>
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/east`}>
                <Button variant="secondary">Preencher LESTE</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/east/dashboard`}>
                <Button variant="ghost">Dashboard LESTE</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/west`}>
                <Button variant="secondary">Preencher OESTE</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/west/dashboard`}>
                <Button variant="ghost">Dashboard OESTE</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/south`}>
                <Button variant="secondary">Preencher SUL</Button>
              </Link>
              <Link href={`/diagnoses/${d.id}/south/dashboard`}>
                <Button variant="ghost">Dashboard SUL</Button>
              </Link>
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

