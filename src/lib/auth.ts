import "server-only";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getAuthEnv } from "@/lib/env";
import { getSession } from "@/lib/session";

export async function requireUser() {
  const session = await getSession();
  if (!session.user) redirect("/login");
  return session.user;
}

export async function getOptionalUser() {
  const session = await getSession();
  return session.user ?? null;
}

export async function assertCredentials(email: string, password: string) {
  const env = getAuthEnv();

  if (email.trim().toLowerCase() !== env.INTERNAL_AUTH_EMAIL.toLowerCase()) {
    return false;
  }

  if (env.INTERNAL_AUTH_PASSWORD_PLAIN) {
    return password === env.INTERNAL_AUTH_PASSWORD_PLAIN;
  }

  return bcrypt.compare(password, env.INTERNAL_AUTH_PASSWORD_HASH ?? "");
}

