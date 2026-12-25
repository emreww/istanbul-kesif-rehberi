/** Kategori gruplarının koyu temaya uygun zemin ve ikon tonları. Fotoğrafı olmayan kartlar birbirinden ayrışsın diye. */
export interface CategoryTone {
  /** CSS `background` değeri */
  bg: string
  /** Kategori adı ve ikon rengi; kart zemininde de okunur */
  fg: string
}

const blend = (from: string, to: string) =>
  `radial-gradient(circle at 25% 15%, rgba(255,255,255,.18), transparent 60%), linear-gradient(145deg, ${from}, ${to})`

const TONES = {
  tarih: { bg: blend('#a86c22', '#6b4014'), fg: '#ffe3ab' },
  muze: { bg: blend('#6d5ac8', '#40338a'), fg: '#ddd6ff' },
  kafe: { bg: blend('#b0683f', '#713c22'), fg: '#ffdcc2' },
  yemek: { bg: blend('#c25736', '#7f2f1e'), fg: '#ffd5c2' },
  doga: { bg: blend('#2b9168', '#155a3f'), fg: '#b8f2d2' },
  manzara: { bg: blend('#2b8fc6', '#165a86'), fg: '#c2e8ff' },
  gece: { bg: blend('#8b49b3', '#552c78'), fg: '#f0d8ff' },
  inanc: { bg: blend('#1b9499', '#0e5c62'), fg: '#b3f3ed' },
  kultur: { bg: blend('#4c74d6', '#2c489a'), fg: '#d2deff' },
  alisveris: { bg: blend('#b94c8f', '#772d5b'), fg: '#ffd6ee' },
  eglence: { bg: blend('#7f962d', '#4d5c18'), fg: '#ecf6b8' },
  diger: { bg: blend('#4478bf', '#2a4d84'), fg: '#dbe6f5' },
} satisfies Record<string, CategoryTone>

const GROUPS: Record<keyof typeof TONES, string[]> = {
  tarih: ['tarihi-yer', 'tarihi-kalinti', 'arkeolojik-sit', 'kale', 'hisar', 'anit', 'anit-mezar', 'cesme', 'hamam', 'turistik-yer'],
  muze: ['muze', 'sanat-galerisi', 'sanat-eseri', 'sanat-merkezi'],
  kafe: ['kafe', 'firin', 'pastane-tatlici'],
  yemek: ['restoran', 'fast-food', 'yemek-alani'],
  doga: ['park', 'piknik-alani', 'kamp-alani', 'karavan-alani', 'dag-evi', 'kopek-parki'],
  manzara: ['seyir-terasi', 'gozlem-kulesi', 'kule', 'deniz-feneri', 'su-kulesi', 'ruzgar-degirmeni'],
  gece: ['bar', 'pub', 'gece-hayati', 'gece-kulubu'],
  inanc: ['dini-yapi'],
  kultur: ['kutuphane', 'kitabevi', 'sinema', 'tiyatro'],
  alisveris: ['alisveris-merkezi', 'hediyelik-esya'],
  eglence: ['lunapark', 'golf-sahasi', 'stadyum', 'kapali-spor-salonu', 'hayvanat-bahcesi'],
  diger: [],
}

const BY_SLUG = new Map(
  Object.entries(GROUPS).flatMap(([group, slugs]) => slugs.map((slug) => [slug, TONES[group as keyof typeof TONES]] as const))
)

export const categoryTone = (slug?: string | null): CategoryTone => (slug && BY_SLUG.get(slug)) || TONES.diger
