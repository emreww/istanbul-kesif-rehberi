/**
 * Sayfa arkası ışıkları. Tek katmanlı CSS gradyanı: bulanık ve hareketli katmanlar
 * mobilde sayfa kaymasının (CLS ~0,7) ana kaynağıydı.
 */
export default function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{
        background: [
          'radial-gradient(circle 420px at 8% 12%, rgba(254, 215, 170, 0.16), transparent)',
          'radial-gradient(circle 400px at 96% 48%, rgba(233, 213, 255, 0.14), transparent)',
          'radial-gradient(circle 420px at 38% 92%, rgba(191, 219, 254, 0.14), transparent)',
        ].join(', '),
      }}
    />
  )
}
