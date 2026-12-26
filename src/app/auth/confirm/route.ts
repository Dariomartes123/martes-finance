import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { RECOVERY_COOKIE, safeNext } from "@/lib/auth/routes";
import { createClient } from "@/lib/supabase/server";

/** Destino das ligações enviadas por email (confirmação e recuperação). */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  let ok = false;
  if (supabase && code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (supabase && tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }
  const next = type === "recovery" ? "/nova-palavra-passe" : safeNext(params.get("next"));
  const response = NextResponse.redirect(new URL(ok ? next : "/entrar?erro=ligacao", request.url));
  // Só quem veio de uma ligação enviada por email pode definir a nova palavra-passe sem a antiga.
  if (ok && next === "/nova-palavra-passe") {
    response.cookies.set(RECOVERY_COOKIE, "1", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 900, path: "/" });
  }
  return response;
}
