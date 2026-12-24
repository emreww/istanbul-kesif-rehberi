import { Camera, Heart, PenLine, Award, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = { review_count: PenLine, favorite_count: Heart, photo_count: Camera }

/** Rozet madalyası: simge ölçüte, dış halkadaki çentik sayısı zorluğa bağlıdır. */
export default function BadgeMedal({
  criteria,
  target,
  earned,
  size = 72,
}: {
  criteria: string
  target: number
  earned: boolean
  size?: number
}) {
  const Glyph = ICONS[criteria] ?? Award
  const notches = target >= 100 ? 24 : target >= 50 ? 18 : target >= 10 ? 12 : 8
  const color = earned ? 'var(--color-gold-300)' : 'var(--color-gray-400)'

  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size, color }}>
      <svg viewBox="0 0 72 72" aria-hidden="true" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor">
        <circle cx="36" cy="36" r="33" strokeWidth="4" strokeOpacity={earned ? 0.9 : 0.5} pathLength={notches * 2} strokeDasharray="1 1" />
        <circle cx="36" cy="36" r="28" strokeWidth="1.5" fill={earned ? 'rgba(255,216,107,.14)' : 'rgba(10,36,71,.6)'} />
      </svg>
      <Glyph aria-hidden="true" className="relative" style={{ width: size * 0.36, height: size * 0.36 }} strokeWidth={1.8} />
    </span>
  )
}
