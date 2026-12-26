"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="space-y-3 rounded-2xl bg-red-50 p-4 text-negative-700">
      <p>Não foi possível carregar os seus dados.</p>
      <button onClick={reset} className="rounded-lg bg-navy-900 px-4 py-2 font-semibold text-white">Tentar novamente</button>
    </div>
  );
}
