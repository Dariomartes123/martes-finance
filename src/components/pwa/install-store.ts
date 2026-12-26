export type InstallEvent = Event & { prompt: () => Promise<unknown> };

let current: InstallEvent | null = null;
const listeners = new Set<() => void>();

export const installStore = {
  get: () => current,
  set(event: InstallEvent | null) { current = event; listeners.forEach((l) => l()); },
  subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
};
