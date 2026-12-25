/** Sahnesi olmayan sayfaların geçişi: sakin iskelet, hareketli sahne yok. */
export default function Loading() {
  return (
    <div role="status" aria-label="Sayfa yükleniyor" className="min-h-[calc(100vh-4rem)] bg-ink-950 page-glow px-4 pt-10">
      <div aria-hidden="true" className="mx-auto max-w-5xl space-y-6">
        <div className="skeleton h-10 w-2/3 max-w-sm" />
        <div className="skeleton h-56" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-36" />
          ))}
        </div>
      </div>
    </div>
  )
}
