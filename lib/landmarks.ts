// Ana sayfa vitrini: veritabanındaki simge mekanlar + Wikimedia Commons fotoğrafları.
// Fotoğraf lisansları kaynak gösterilmesini ister; credit/license alanları sayfada listelenir.
const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/thumb'

export interface Landmark {
  id: string
  blurb: string
  image: string
  /** object-position: dikey fotoğraflarda yapının kadrajda kalması için */
  focus?: string
  credit: string
  license: string
  source: string
}

export const KIZ_KULESI_ID = 'af5da1d6-03ae-40b0-8e75-15c106f11a79'

export const LANDMARKS: Landmark[] = [
  {
    id: '72340f6a-eb1c-4176-a448-774f8306f883',
    blurb: 'Cenevizlilerden kalan kuleden Haliç ve tarihi yarımada bir bakışta.',
    image: `${COMMONS}/f/f7/Istanbul_asv2020-02_img48_Galata_Tower.jpg/960px-Istanbul_asv2020-02_img48_Galata_Tower.jpg`,
    focus: '50% 6%',
    credit: 'A.Savin',
    license: 'FAL',
    source: 'https://commons.wikimedia.org/wiki/File:Istanbul_asv2020-02_img48_Galata_Tower.jpg',
  },
  {
    id: 'ab96f9d0-f40b-42c9-87c4-cc6363b25a4f',
    blurb: '537’den beri ayakta: kubbesiyle mimarlık tarihini değiştiren yapı.',
    image: `${COMMONS}/4/4a/Hagia_Sophia_%28228968325%29.jpeg/960px-Hagia_Sophia_%28228968325%29.jpeg`,
    credit: 'Adli Wahid',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Hagia_Sophia_(228968325).jpeg',
  },
  {
    id: KIZ_KULESI_ID,
    blurb: 'Boğaz’ın ortasındaki kule; gün batımını Salacak kıyısından izle.',
    image: `${COMMONS}/a/a8/Istanbul_K%C4%B1z_Kulesi_%2854511155871%29_%28cropped%29.jpg/960px-Istanbul_K%C4%B1z_Kulesi_%2854511155871%29_%28cropped%29.jpg`,
    focus: '50% 4%',
    credit: 'Jorge Franganillo',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Istanbul_Kız_Kulesi_(54511155871)_(cropped).jpg',
  },
  {
    id: 'af609a81-6dc7-4db8-82c8-36cfcb068b08',
    blurb: 'Şehrin altındaki sütun ormanı ve Medusa başları.',
    image: `${COMMONS}/4/4b/Yerebatan_Sarn%C4%B1c%C4%B1_RT.jpg/960px-Yerebatan_Sarn%C4%B1c%C4%B1_RT.jpg`,
    credit: 'R.Tasci',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Yerebatan_Sarnıcı_RT.jpg',
  },
  {
    id: '691deefa-69ef-461c-b98f-3d858101a4e7',
    blurb: 'Osmanlı’nın yüzyıllarca yönetildiği avlular, harem ve hazine.',
    image: `${COMMONS}/0/06/Topkap%C4%B1_-_01.jpg/960px-Topkap%C4%B1_-_01.jpg`,
    credit: 'Carlos Delgado',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Topkapı_-_01.jpg',
  },
  {
    id: 'c2245c1c-7004-4b2c-9991-400886e92a0a',
    blurb: 'Mimar Sinan’ın eseri; bahçesinden Haliç manzarası açılır.',
    image: `${COMMONS}/3/38/S%C3%BCleymaniyeMosqueIstanbul_%28cropped%29.jpg/960px-S%C3%BCleymaniyeMosqueIstanbul_%28cropped%29.jpg`,
    credit: 'Hunanuk',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:SüleymaniyeMosqueIstanbul_(cropped).jpg',
  },
]
