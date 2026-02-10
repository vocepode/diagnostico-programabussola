import "server-only";

import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { getAuthEnv } from "@/lib/env";

export type SessionUser = {
  email: string;
};

export type SessionData = {
  user?: SessionUser;
};

// Tipo compatível com o CookieStore do iron-session (não é exportado no pacote)
type SameSite = "lax" | "strict" | "none";
type Priority = "low" | "medium" | "high";

interface ResponseCookie {
  name: string;
  value: string;
  expires?: Date | number;
  domain?: string;
  path?: string;
  sameSite?: SameSite;
  secure?: boolean;
  httpOnly?: boolean;
  maxAge?: number;
  priority?: Priority;
}

interface CookieStore {
  get: (name: string) => { name: string; value: string } | undefined;
  set: {
    (name: string, value: string, cookie?: Partial<ResponseCookie>): void;
    (options: ResponseCookie): void;
  };
}

export function getSessionOptions(): SessionOptions {
  const env = getAuthEnv();
  return {
    cookieName: "vp_session",
    password: env.SESSION_PASSWORD,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  };
}

export async function getSession() {
  // Em Next 15, `cookies()` pode ser async; `await` é seguro em ambos os casos.
  const store = await cookies();
  return getIronSession<SessionData>(
    store as unknown as CookieStore,
    getSessionOptions(),
  );
}

