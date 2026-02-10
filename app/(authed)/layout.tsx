import { requireUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default async function AuthedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-neutral-200">
        <div className="mx-auto max-w-5xl px-6 py-3 flex items-center justify-between">
          <div className="font-semibold">VocêPode | Diagnóstico Programa Bússola</div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-neutral-600">{user.email}</div>
            <form action="/api/auth/logout" method="post">
              <Button variant="secondary" type="submit">
                Sair
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-6">{children}</main>
    </div>
  );
}

