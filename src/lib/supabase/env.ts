export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  // Trava de segurança: uma chave secreta nunca pode estar numa variável pública.
  if (key.startsWith("sb_secret_")) throw new Error("Use a chave publishable, não a secreta.");
  return { url, key };
}
