import { InstallButton } from "@/components/pwa/InstallButton";
import { Logo } from "@/components/marca/Logo";
import { supabaseEnv } from "@/lib/supabase/env";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-4 py-8">
      <Logo />
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      {!supabaseEnv() && (
        <p role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          O serviço de contas ainda não está configurado.
        </p>
      )}
      {children}
      <InstallButton />
    </main>
  );
}
