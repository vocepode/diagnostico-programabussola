import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { upsertTemplate } from "@/lib/db/templates";

import template from "@/templates/compass-north.v2.json";

export async function POST() {
  await requireUser();

  const method = template?.diagnostic?.meta?.method ?? "COMPASS";
  const version = template?.diagnostic?.meta?.version ?? "2.0";
  const name = template?.diagnostic?.meta?.name ?? "Carta de Navegação — NORTE";

  const saved = await upsertTemplate({
    name,
    method,
    version,
    json: template,
  });

  return NextResponse.json(
    {
      ok: true,
      template: { id: saved.id, method: saved.method, version: saved.version, name: saved.name },
      hint: "Template seedado/atualizado com sucesso.",
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

