import { NextResponse } from "next/server";
import { assertCredentials } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const rl = rateLimit({ key: `login:${ip}`, limit: 10, windowMs: 10 * 60 * 1000 });
  if (!rl.ok) {
    return NextResponse.redirect(new URL("/login?error=rate", request.url), 303);
  }

  const formData = await request.formData();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const ok = await assertCredentials(email, password);
  if (!ok) {
    return NextResponse.redirect(new URL("/login?error=1", request.url), 303);
  }

  const session = await getSession();
  session.user = { email: email.trim().toLowerCase() };
  await session.save();

  return NextResponse.redirect(new URL("/diagnoses", request.url), 303);
}

