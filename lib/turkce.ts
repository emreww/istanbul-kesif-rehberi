const BIRLER = ['', '’i', '’si', '’ü', '’ü', '’i', '’sı', '’si', '’i', '’u']
const ONLAR = ['', '’u', '’si', '’u', '’ı', '’si', '’ı', '’i', '’i', '’ı']

/** Sayıya belirtme eki ekler: 100 -> "100’ü", 27 -> "27’si". 1.000'den küçük sayılar içindir. */
export function sayiyiBelirt(n: number): string {
  if (n === 0) return '0’ı'
  if (n % 100 === 0) return `${n}’ü`
  return n + (n % 10 ? BIRLER[n % 10] : ONLAR[(n % 100) / 10])
}
