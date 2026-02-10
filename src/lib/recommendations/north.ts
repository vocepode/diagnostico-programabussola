import "server-only";

import type { LateralScore } from "@/lib/scoring/engine";
import type { RedFlag } from "@/lib/redFlags/north";

export function computeNorthRecommendations({
  lateralScores,
  redFlags,
}: {
  lateralScores: LateralScore[];
  redFlags: RedFlag[];
}) {
  const recs: string[] = [];

  const sorted = [...lateralScores].sort((a, b) => a.score - b.score);
  for (const ls of sorted.slice(0, 3)) {
    if (ls.score < 60) {
      if (ls.lateralId === "positioning") {
        recs.push("Revisar frase de 1 linha + recortes (matrioska) para deixar o Norte explícito.");
      } else if (ls.lateralId === "audience") {
        recs.push("Mapear cliente ideal atual e ajustar conteúdo de aquisição para atrair perfil qualificado.");
      } else if (ls.lateralId === "portfolio") {
        recs.push("Organizar esteira (entrada → core → continuidade) e cortar frentes que não reforçam o Norte.");
      } else if (ls.lateralId === "value_proposition") {
        recs.push("Clarificar transformação e provas; alinhar proposta em conteúdo, venda e atendimento.");
      } else if (ls.lateralId === "strategic_decision") {
        recs.push("Definir 1 prioridade do ciclo e traduzir em critérios de decisão para o time.");
      } else if (ls.lateralId === "choice_criteria") {
        recs.push("Definir regras de 'não entra' e um checklist de decisões alinhado ao Norte.");
      }
    }
  }

  for (const rf of redFlags.slice(0, 2)) {
    recs.push(rf.firstFix);
  }

  // Únicas e no máximo 5
  return Array.from(new Set(recs)).slice(0, 5);
}

