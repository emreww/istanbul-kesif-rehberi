export default function KesfetLoading() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ink-950 page-glow pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p role="status" className="mb-6 text-sm text-slate-300">
          Mekanlar yükleniyor
        </p>
        <div aria-hidden="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="skeleton h-24 rounded-card" />
          ))}
        </div>
      </div>
    </div>
  )
}
