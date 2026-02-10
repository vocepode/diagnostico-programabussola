import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <main className="min-h-screen grid place-items-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Image
            src="/logo.svg"
            alt="VocêPode"
            width={120}
            height={36}
            className="h-10 w-auto object-contain"
          />
        </div>
        <Card>
          <CardHeader className="space-y-1">
            <div className="text-lg font-semibold">Acesso ao Diagnóstico</div>
            <div className="text-sm text-neutral-600">
              Email e senha de acesso interno
            </div>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              action="/api/auth/login"
              method="post"
            >
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>
              <Button className="w-full" type="submit">
                Acesso ao Diagnóstico
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-center text-sm text-neutral-600">
          Carta de Navegação Programa Bússola 2026
        </p>
        <p className="text-center text-xs text-neutral-500">
          VocêPode® — vocepodevendermais.com.br
        </p>
      </div>
    </main>
  );
}

