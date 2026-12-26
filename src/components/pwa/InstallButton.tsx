"use client";

import { useSyncExternalStore } from "react";
import { installStore } from "./install-store";

const never = () => () => {};
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !matchMedia("(display-mode: standalone)").matches;

export function InstallButton() {
  const event = useSyncExternalStore(installStore.subscribe, installStore.get, () => null);
  const ios = useSyncExternalStore(never, isIos, () => false);

  if (event) {
    return (
      <button
        type="button" className="w-full rounded-xl bg-positive-700 px-5 py-3 font-semibold text-white"
        onClick={async () => { await event.prompt(); installStore.set(null); }}
      >
        Instalar aplicação
      </button>
    );
  }
  if (ios) return <p className="rounded-xl border border-navy-100 bg-white p-3 text-sm">Para instalar no iPhone: no Safari, toque em <strong>Partilhar</strong> e depois em <strong>Adicionar ao ecrã principal</strong>.</p>;
  return null;
}
