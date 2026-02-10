import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

async function createDiagnosis(formData: FormData) {
  "use server";

  await requireUser();

  const companyName = String(formData.get("companyName") ?? "").trim();
  const contactName = String(formData.get("contactName") ?? "").trim();
  const mentorName = String(formData.get("mentorName") ?? "").trim();
  const programCycle = String(formData.get("programCycle") ?? "").trim();
  const diagnosisDate = String(formData.get("diagnosisDate") ?? "").trim();
  const diagnosisType = String(formData.get("diagnosisType") ?? "").trim();

  if (!["initial", "cycle_review"].includes(diagnosisType)) {
    throw new Error("Tipo de diagnóstico inválido.");
  }
  if (!/^Trimestre [1-4]$/.test(programCycle)) {
    throw new Error("Ciclo avaliado inválido.");
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("diagnosis")
    .insert({
      company_name: companyName,
      contact_name: contactName,
      mentor_name: mentorName,
      program_cycle: programCycle,
      diagnosis_type: diagnosisType,
      diagnosis_date: diagnosisDate,
      status: "draft",
    })
    .select("id")
    .single();

  if (error) throw error;
  redirect(`/diagnoses/${data.id}/north`);
}

export default async function NewDiagnosisPage() {
  await requireUser();

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Novo diagnóstico</h1>
        <p className="text-sm text-neutral-600">
          Dados do Diagnóstico
        </p>
      </div>

      <Card>
        <CardHeader className="font-semibold">Dados do Diagnóstico</CardHeader>
        <CardContent>
          <form action={createDiagnosis} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="companyName">Nome da empresa</Label>
              <Input id="companyName" name="companyName" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contactName">Nome do responsável</Label>
              <Input id="contactName" name="contactName" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mentorName">Mentor responsável</Label>
              <Input id="mentorName" name="mentorName" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="diagnosisDate">Data</Label>
              <Input
                id="diagnosisDate"
                name="diagnosisDate"
                type="date"
                defaultValue={today}
                required
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium text-neutral-900">Ciclo avaliado</div>
              <div className="grid gap-2">
                <label className="flex items-center gap-2 text-sm text-neutral-800">
                  <input type="radio" name="programCycle" value="Trimestre 1" required />
                  Trimestre 1
                </label>
                <label className="flex items-center gap-2 text-sm text-neutral-800">
                  <input type="radio" name="programCycle" value="Trimestre 2" required />
                  Trimestre 2
                </label>
                <label className="flex items-center gap-2 text-sm text-neutral-800">
                  <input type="radio" name="programCycle" value="Trimestre 3" required />
                  Trimestre 3
                </label>
                <label className="flex items-center gap-2 text-sm text-neutral-800">
                  <input type="radio" name="programCycle" value="Trimestre 4" required />
                  Trimestre 4
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium text-neutral-900">Tipo de diagnóstico</div>
              <div className="grid gap-2">
                <label className="flex items-center gap-2 text-sm text-neutral-800">
                  <input type="radio" name="diagnosisType" value="initial" defaultChecked required />
                  Inicial
                </label>
                <label className="flex items-center gap-2 text-sm text-neutral-800">
                  <input type="radio" name="diagnosisType" value="cycle_review" required />
                  Revisão de ciclo
                </label>
              </div>
            </div>
            <div className="sm:col-span-2 pt-2">
              <Button type="submit">Iniciar diagnóstico</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

