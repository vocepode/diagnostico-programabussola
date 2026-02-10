import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { upsertTemplate } from "@/lib/db/templates";

import template from "@/templates/compass-west.v2.json";

export async function POST() {
  await requireUser();

  const method = template?.diagnostic?.meta?.method ?? "COMPASS";
  const version = template?.diagnostic?.meta?.version ?? "WEST-2";
  const name = template?.diagnostic?.meta?.name ?? "Carta de Navegação — OESTE";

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
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

