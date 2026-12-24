/** Puanı olmayan mekan 0.0 değil "Yeni" görünür; 0.0 kötü puan gibi okunuyordu. */
export function ratingText(average: unknown): string {
  const value = Number(average)
  return value > 0 ? value.toFixed(1) : 'Yeni'
}

/** Paylaşım metinleri için: " — 4.2 puan" ya da puan yoksa boş. */
export function ratingSuffix(average: unknown): string {
  const value = Number(average)
  return value > 0 ? ` — ${value.toFixed(1)} puan` : ''
}
