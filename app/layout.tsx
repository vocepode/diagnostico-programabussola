import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VocêPode — Diagnóstico (NORTE)",
  description: "Carta de Navegação — Diagnóstico do Programa Bússola",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-neutral-50 text-neutral-950 antialiased">
        {children}
      </body>
    </html>
  );
}

