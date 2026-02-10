import { z } from "zod";

const authEnvSchema = z
  .object({
    SESSION_PASSWORD: z.string().min(32),
    INTERNAL_AUTH_EMAIL: z.string().email(),
    // Preferência: usar hash (produção). Em dev, pode usar password em texto.
    INTERNAL_AUTH_PASSWORD_HASH: z.string().min(1).optional(),
    INTERNAL_AUTH_PASSWORD_PLAIN: z.string().min(1).optional(),
    APP_BASE_URL: z.string().url().optional(),
  })
  .refine(
    (v) => Boolean(v.INTERNAL_AUTH_PASSWORD_HASH || v.INTERNAL_AUTH_PASSWORD_PLAIN),
    {
      message:
        "Defina INTERNAL_AUTH_PASSWORD_HASH (recomendado) ou INTERNAL_AUTH_PASSWORD_PLAIN (dev).",
      path: ["INTERNAL_AUTH_PASSWORD_HASH"],
    },
  );

const supabaseEnvSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export function getAuthEnv() {
  const parsed = authEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(
      `Variáveis de ambiente (auth) inválidas:\n${parsed.error.message}\n\n` +
        `Dica: preencha SESSION_PASSWORD (>=32 chars), INTERNAL_AUTH_EMAIL e INTERNAL_AUTH_PASSWORD_HASH (ou INTERNAL_AUTH_PASSWORD_PLAIN em dev).`,
    );
  }
  return parsed.data;
}

export function getSupabaseEnv() {
  const parsed = supabaseEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(
      `Variáveis de ambiente (Supabase) inválidas:\n${parsed.error.message}\n\n` +
        `Dica: preencha SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.`,
    );
  }
  return parsed.data;
}

