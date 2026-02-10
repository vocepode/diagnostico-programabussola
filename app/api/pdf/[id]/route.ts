import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getAuthEnv } from "@/lib/env";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireUser();
  const { id } = await params;

  const env = getAuthEnv();
  const baseUrl = env.APP_BASE_URL ?? new URL(request.url).origin;
  // Compat: rota antiga gera o PDF do NORTE
  const targetUrl = `${baseUrl}/pdf/north/${id}`;

  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(targetUrl, { waitUntil: "networkidle" });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" },
    });

    // Garante ArrayBuffer (evita tipagem SharedArrayBuffer)
    const arrayBuffer = new ArrayBuffer(pdf.byteLength);
    new Uint8Array(arrayBuffer).set(pdf);

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="carta-navegacao-norte-${id}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } finally {
    await browser.close();
  }
}

