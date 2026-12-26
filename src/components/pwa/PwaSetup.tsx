"use client";

import { useEffect, useSyncExternalStore } from "react";
import { installStore, type InstallEvent } from "./install-store";

const subscribe = (notify: () => void) => {
  addEventListener("online", notify);
  addEventListener("offline", notify);
  return () => { removeEventListener("online", notify); removeEventListener("offline", notify); };
};

/** Regista o service worker, guarda o pedido de instalação e avisa quando não há ligação. */
export function PwaSetup() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    const onPrompt = (e: Event) => { e.preventDefault(); installStore.set(e as InstallEvent); };
    const onInstalled = () => installStore.set(null);
    addEventListener("beforeinstallprompt", onPrompt);
    addEventListener("appinstalled", onInstalled);
    return () => { removeEventListener("beforeinstallprompt", onPrompt); removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (online) return null;
  return (
    <p role="alert" className="fixed inset-x-0 top-0 z-50 bg-negative-700 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-center text-sm font-semibold text-white">
      Sem ligação à internet. Não é possível carregar nem guardar dados.
    </p>
  );
}
