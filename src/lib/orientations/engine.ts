import "server-only";

import type { AnswerRow } from "@/lib/db/answers";
import type { DiagnosisRow } from "@/lib/db/diagnoses";
import type { CompassAggregate } from "@/lib/diagnostic/compassAggregate";
import type { AnswerValue } from "@/lib/diagnostic/types";
import {
  ORIENTATION_TEMPLATES,
  renderTemplate,
  type OrientationId,
  type OrientationRenderVars,
} from "@/lib/orientations/templates";

export type RenderedOrientation = ReturnType<typeof renderTemplate>;

function formatDateISOToBR(iso: string) {
  // iso: YYYY-MM-DD
  const d = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function readAnswerValue(answer: AnswerRow | undefined): AnswerValue | null {
  if (!answer) return null;
  const v = answer.value as AnswerValue;
  if (!v || typeof v !== "object") return null;
  if (v.type === "single_choice" && typeof v.value === "string") return v;
  if (v.type === "open" && typeof v.value === "string") return v;
  return null;
}

function getSingleChoice(answers: AnswerRow[], questionId: string): string | null {
  const a = answers.find((x) => x.question_id === questionId);
  const v = readAnswerValue(a ?? undefined);
  if (!v || v.type !== "single_choice") return null;
  return v.value;
}

function maxDelta(scores: Array<number>) {
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  return { min, max, delta: max - min };
}

function hasAnyRedFlags(v: unknown): boolean {
  if (!v) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v as Record<string, unknown>).length > 0;
  return Boolean(v);
}

function varsFromDiagnosis(d: DiagnosisRow): OrientationRenderVars {
  return {
    data: formatDateISOToBR(d.diagnosis_date),
    empresa: d.company_name,
    mentor: d.mentor_name,
    trimestre: d.program_cycle,
  };
}

function labelFromCardinal(c: NonNullable<CompassAggregate["criticalCardinal"]>) {
  if (c === "NORTE") return "NORTE (Direção)";
  if (c === "LESTE") return "LESTE (Presença & Comunicação)";
  if (c === "OESTE") return "OESTE (Sistema de Vendas)";
  return "SUL (Governo & Sustentação)";
}

export function computeOrientation({
  diagnosis,
  aggregate,
  answers,
}: {
  diagnosis: DiagnosisRow;
  aggregate: CompassAggregate;
  answers: AnswerRow[];
}): RenderedOrientation | null {
  const vars = varsFromDiagnosis(diagnosis);

  const north = aggregate.scores.norte;
  const east = aggregate.scores.leste;
  const west = aggregate.scores.oeste;
  const south = aggregate.scores.sul;

  // 1) NORTE insuficiente (trava global)
  if (typeof north === "number" && north < 60) {
    return renderTemplate(ORIENTATION_TEMPLATES.o1_north_insufficient, vars);
  }

  // 4) Execução sem governo (SUL muito baixo com LESTE/OESTE altos)
  if (
    typeof south === "number" &&
    south < 60 &&
    ((typeof east === "number" && east >= 75) || (typeof west === "number" && west >= 75))
  ) {
    return renderTemplate(ORIENTATION_TEMPLATES.o4_execution_without_governance, vars);
  }

  // 3) Desalinhamento: delta >= 25 (precisa dos 4 scores)
  if ([north, east, west, south].every((v) => typeof v === "number")) {
    const { delta } = maxDelta([north as number, east as number, west as number, south as number]);
    if (delta >= 25) {
      return renderTemplate(ORIENTATION_TEMPLATES.o3_misalignment, vars);
    }
  }

  // 7) Dispersão: sinais por respostas do NORTE
  const port2 = getSingleChoice(answers, "port_2");
  const dec1 = getSingleChoice(answers, "dec_1");
  const dispersion =
    port2 === "Tenho muitas frentes abertas" ||
    port2 === "Vivo apagando incêndio" ||
    (typeof dec1 === "string" && dec1 !== "Sim");
  if (dispersion) {
    return renderTemplate(ORIENTATION_TEMPLATES.o7_dispersion, vars);
  }

  // 6) Falsa sensação de controle (médio + improviso/reatividade)
  if (
    typeof aggregate.overallScore === "number" &&
    aggregate.overallScore >= 40 &&
    aggregate.overallScore <= 74 &&
    (hasAnyRedFlags(aggregate.snapshots.sul?.red_flags) ||
      hasAnyRedFlags(aggregate.snapshots.oeste?.red_flags))
  ) {
    // Contextualiza: prioriza o cardeal crítico quando fizer sentido (SUL vs OESTE).
    // Fallback: usa origem das red flags quando o cardeal crítico não for SUL/OESTE.
    if (aggregate.criticalCardinal === "OESTE") {
      return renderTemplate(ORIENTATION_TEMPLATES.o6_sales_system_fragile, vars);
    }
    if (aggregate.criticalCardinal === "SUL") {
      return renderTemplate(ORIENTATION_TEMPLATES.o6_false_control, vars);
    }
    if (hasAnyRedFlags(aggregate.snapshots.oeste?.red_flags)) {
      return renderTemplate(ORIENTATION_TEMPLATES.o6_sales_system_fragile, vars);
    }
    return renderTemplate(ORIENTATION_TEMPLATES.o6_false_control, vars);
  }

  // 5) Potencial de escala (todos >= 60, sem delta >= 25, sem sinais acima)
  if ([north, east, west, south].every((v) => typeof v === "number")) {
    const allHealthy =
      (north as number) >= 60 &&
      (east as number) >= 60 &&
      (west as number) >= 60 &&
      (south as number) >= 60;
    const { delta } = maxDelta([north as number, east as number, west as number, south as number]);
    const noStructuralRedFlags =
      !hasAnyRedFlags(aggregate.snapshots.sul?.red_flags) &&
      !hasAnyRedFlags(aggregate.snapshots.oeste?.red_flags);
    if (allHealthy && delta < 25 && noStructuralRedFlags) {
      return renderTemplate(ORIENTATION_TEMPLATES.o5_scale_ready, vars);
    }
  }

  // 2) Cardeal mais fraco (foco tático)
  if (aggregate.criticalCardinal) {
    return renderTemplate(ORIENTATION_TEMPLATES.o2_weakest_cardinal, {
      ...vars,
      cardeal: labelFromCardinal(aggregate.criticalCardinal),
    });
  }

  return null;
}

export function orientationId(o: RenderedOrientation | null): OrientationId | null {
  return o?.id ?? null;
}

