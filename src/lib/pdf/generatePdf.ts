import "server-only";

type PdfOptions = {
  url: string;
  cookieHeader?: string | null;
  format?: "A4";
  margin?: { top: string; right: string; bottom: string; left: string };
  viewport?: { width: number; height: number };
};

export async function generatePdfFromUrl({
  url,
  cookieHeader,
  format = "A4",
  margin = { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" },
  viewport = { width: 1280, height: 720 },
}: PdfOptions): Promise<Uint8Array> {
  // Prefer Puppeteer + @sparticuz/chromium in serverless (Vercel).
  if (process.env.VERCEL) {
    const chromium = (await import("@sparticuz/chromium")).default;
    const puppeteer = (await import("puppeteer-core")).default;

    const browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });

    try {
      const page = await browser.newPage();
      await page.setViewport(viewport);
      if (cookieHeader) {
        await page.setExtraHTTPHeaders({ cookie: cookieHeader });
      }
      await page.goto(url, { waitUntil: "networkidle0" });
      // Mantém layout igual ao da visualização (screen), evita CSS de impressão diferente.
      await page.emulateMediaType("screen");
      const pdf = await page.pdf({
        format,
        printBackground: true,
        margin,
        preferCSSPageSize: true,
      });
      return pdf;
    } finally {
      await browser.close();
    }
  }

  // Local/dev fallback: Playwright (já estava no projeto).
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport });
    if (cookieHeader) {
      await page.setExtraHTTPHeaders({ cookie: cookieHeader });
    }
    await page.goto(url, { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "screen" });
    const pdf = await page.pdf({
      format,
      printBackground: true,
      margin,
      preferCSSPageSize: true,
    });
    return pdf;
  } finally {
    await browser.close();
  }
}

