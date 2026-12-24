// Overture satırlarını (GeoJSONSeq) süzer ve public.places_overture tablosunun CSV'sine çevirir.
// Kullanım: node donustur.mjs girdi.geojsonl cikti.csv [en-dusuk-guven, varsayılan 0.8]
import { createReadStream, createWriteStream } from 'node:fs'
import { once } from 'node:events'
import { createInterface } from 'node:readline'

const [girdi, cikti, guvenArg = '0.8'] = process.argv.slice(2)
const enDusukGuven = Number(guvenArg)
if (!girdi || !cikti || !Number.isFinite(enDusukGuven)) {
  console.error('Kullanım: node donustur.mjs girdi.geojsonl cikti.csv [en-dusuk-guven]')
  process.exit(1)
}

// Overture kategorisi -> categories.id. Yalnızca gezi rehberine uyan kategoriler alınır.
// En özel kategoriden en genele bakılır; aynı düzeyde ilk eşleşen kural kazanır.
const KURALLAR = [
  // null: üst kategorisi bir kurala uysa da rehbere alınmaz
  [null, /^(religious_organization|coffee_and_tea_supplies|delicatessen|internet_cafe|playground|dog_park|airport_lounge|music_venue|karaoke_venue|comedy_club)$/],
  [2, /^(hookah_bar|smoothie_juice_bar)$/],
  [1, /^salad_bar$/],
  [25, /^water_park$/],
  [84, /movie_theater|drive_in_theater|cinema/],
  [149, /(turkish_bath|hammam|hamam)/],
  [3, /(^|_)museum$/],
  [8, /art_gallery/],
  [85, /(^|_)theat(re|er)$|performing_arts_venue/],
  [39, /(^|_)library$/],
  [58, /book_?store|bookshop/],
  [93, /shopping_(mall|center)/],
  [136, /mosque|church|synagogue|cathedral|monastery|place_of_worship/],
  [30, /monument|memorial|statue/],
  [6, /historic|castle|palace|fort$|ruin|archaeological/],
  [25, /(^|_)beach$|aquarium|(^|_)zoo$|tourist_attraction|amusement_park|theme_park|scenic|lookout|botanical_garden/],
  [4, /^(park|city_park|public_park|national_park|state_park|nature_reserve|urban_park)$/],
  [83, /cultural_center|arts_center/],
  [148, /dessert|ice_cream|patisserie|cake_shop|chocolat|candy_store|confectionery/],
  [21, /bakery|bagel/],
  [95, /(^|_)pub$/],
  [76, /(^|_)bar$|brewery|lounge$/],
  [2, /cafe|coffee|tea_room|tea_house/],
  [35, /fast_food|burger|pizza|sandwich|doner|kebab_stand|food_truck/],
  [1, /restaurant|eatery|diner|bistro|steakhouse|meyhane|gastropub/],
]

function kategoriBul(p) {
  const yol = [...(p.taxonomy?.hierarchy ?? [])].reverse()
  if (p.basic_category) yol.push(p.basic_category)
  for (const ad of yol) {
    const kural = KURALLAR.find(([, desen]) => desen.test(ad))
    if (kural) return kural[0]
  }
  return null
}

const temiz = (d) => String(d ?? '').replace(/\s+/g, ' ').trim()

function httpAdresi(d) {
  const ham = temiz(d)
  if (!ham) return ''
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(ham) ? ham : `https://${ham}`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

function instagramAdi(p) {
  for (const adres of [...(p.socials ?? []), ...(p.websites ?? [])]) {
    const ad = String(adres).match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([a-z0-9._]{2,30})\/?(?:\?.*)?$/i)?.[1]
    if (ad && !['explore', 'reel', 'reels', 'stories'].includes(ad.toLowerCase())) return ad
  }
  return ''
}

const hucre = (d) => {
  const s = String(d ?? '')
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

const SUTUNLAR = ['overture_id', 'name', 'latitude', 'longitude', 'category_id', 'overture_category',
  'confidence', 'address', 'phone', 'website', 'instagram', 'sources']
const sayac = { okunan: 0, yazilan: 0, adsiz: 0, kapali: 0, dusukGuven: 0, baskaIl: 0, kategoriDisi: 0 }
const disarida = new Map()
const gorulen = new Set()

const yaz = createWriteStream(cikti)
yaz.write(SUTUNLAR.join(',') + '\n')

for await (const satir of createInterface({ input: createReadStream(girdi), crlfDelay: Infinity })) {
  const metin = satir.replace(/^\x1e/, '').trim()
  if (!metin) continue
  const kayit = JSON.parse(metin)
  const p = kayit.properties ?? {}
  sayac.okunan++

  const id = p.id ?? kayit.id
  const ad = temiz(p.names?.primary)
  const [boylam, enlem] = kayit.geometry?.coordinates ?? []
  if (!id || ad.length < 2 || !Number.isFinite(enlem) || !Number.isFinite(boylam) || gorulen.has(id)) { sayac.adsiz++; continue }
  if (p.operating_status && p.operating_status !== 'open') { sayac.kapali++; continue }
  if (!(p.confidence >= enDusukGuven)) { sayac.dusukGuven++; continue }

  const adres = p.addresses?.[0] ?? {}
  // İl bilgisi varsa kullan; yoksa ilçe eşlemesi SQL'de komşu mekanlardan yapılır.
  const bolge = temiz(adres.region).toLocaleLowerCase('tr')
  if (bolge && !/^(tr-)?34$|istanbul|i̇stanbul/.test(bolge)) { sayac.baskaIl++; continue }

  const kategori = kategoriBul(p)
  const hamKategori = p.taxonomy?.primary ?? p.basic_category ?? ''
  if (kategori === null) {
    sayac.kategoriDisi++
    disarida.set(hamKategori || '(boş)', (disarida.get(hamKategori || '(boş)') ?? 0) + 1)
    continue
  }

  gorulen.add(id)
  const instagram = instagramAdi(p)
  const site = (p.websites ?? []).map(httpAdresi).find((u) => u && !/^https?:\/\/(www\.)?instagram\.com\//i.test(u)) ?? ''
  const degerler = [id, ad, enlem, boylam, kategori, hamKategori, p.confidence, temiz(adres.freeform),
    temiz(p.phones?.[0]), site, instagram,
    [...new Set((p.sources ?? []).map((s) => s.dataset).filter(Boolean))].join(' | ')]
  if (!yaz.write(degerler.map(hucre).join(',') + '\n')) await once(yaz, 'drain')
  sayac.yazilan++
}
yaz.end()
await once(yaz, 'finish')

console.log(`\nOkunan: ${sayac.okunan}`)
console.log(`CSV'ye yazılan: ${sayac.yazilan}`)
console.log(`Elenen: ${sayac.adsiz} adsız/bozuk, ${sayac.kapali} kapalı, ${sayac.dusukGuven} düşük güven, ${sayac.baskaIl} başka il, ${sayac.kategoriDisi} rehber dışı kategori`)
console.log('\nDışarıda kalan en kalabalık 40 kategori (rehbere uygun olan varsa KURALLAR listesine ekle):')
for (const [ad, n] of [...disarida].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(`  ${n}\t${ad}`)
console.log(`\nDosya: ${cikti}`)
