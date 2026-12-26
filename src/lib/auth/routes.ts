export const RECOVERY_COOKIE = "mf_recuperacao";
export const PRIVATE_PATHS = ["/painel", "/nova-palavra-passe"];
export const GUEST_PATHS = ["/entrar", "/registar", "/recuperar"];

const matches = (list: string[], path: string) => list.some((p) => path === p || path.startsWith(`${p}/`));

/** Para onde redirecionar, ou null se o pedido pode continuar. */
export function redirectFor(path: string, signedIn: boolean): string | null {
  if (!signedIn && matches(PRIVATE_PATHS, path)) return "/entrar";
  if (signedIn && matches(GUEST_PATHS, path)) return "/painel";
  return null;
}

/** Só aceita destinos conhecidos, para impedir redirecionamentos para outros sites. */
export const safeNext = (next: string | null) => (next === "/nova-palavra-passe" ? next : "/painel");
