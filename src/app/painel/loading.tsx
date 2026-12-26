export default function Loading() {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">A carregar…</span>
      {[28, 20, 40].map((h) => <div key={h} style={{ height: `${h * 4}px` }} className="animate-pulse rounded-2xl bg-navy-100 motion-reduce:animate-none" />)}
    </div>
  );
}
