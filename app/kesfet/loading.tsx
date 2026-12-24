import { TramLoader } from '@/components/scenes/TramLoader'

export default function KesfetLoading() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ink-950 pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p role="status" className="font-serif text-2xl text-white">
          Mekanlar yükleniyor
        </p>
        <TramLoader />
        <div aria-hidden="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton h-64 rounded-card" />
          ))}
        </div>
      </div>
    </div>
  )
}
