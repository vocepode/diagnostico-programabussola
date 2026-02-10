import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getAuthEnv } from "@/lib/env";
import { generatePdfFromUrl } from "@/lib/pdf/generatePdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireUser();
  const { id } = await params;

  const env = getAuthEnv();
  const baseUrl = env.APP_BASE_URL ?? new URL(request.url).origin;
  const targetUrl = `${baseUrl}/pdf/compass/${id}`;

  const cookieHeader = request.headers.get("cookie");
  const pdf = await generatePdfFromUrl({ url: targetUrl, cookieHeader });

  // Garante ArrayBuffer (evita tipagem SharedArrayBuffer)
  const arrayBuffer = new ArrayBuffer(pdf.byteLength);
  new Uint8Array(arrayBuffer).set(pdf);

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="carta-navegacao-geral-${id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

