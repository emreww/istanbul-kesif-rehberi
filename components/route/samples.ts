import type { TravelMode } from './types'

/** coverId: ana sayfada kullanılan simge mekan fotoğrafı (lib/landmarks.ts). Örnek rotalar veritabanındaki gerçek mekan kayıtlarını kullanır; süre ve mesafe canlı hesaplanır. */
export const SAMPLE_ROUTES: { slug: string; title: string; stops: string; mode: TravelMode; placeIds: string[]; coverId: string }[] = [
  {
    slug: 'tarihi-yarimada',
    coverId: 'ab96f9d0-f40b-42c9-87c4-cc6363b25a4f',
    title: 'Tarihi yarımada yürüyüşü',
    stops: 'Topkapı Sarayı, Ayasofya, Yerebatan Sarnıcı, Süleymaniye Camii',
    mode: 'walking',
    placeIds: [
      '691deefa-69ef-461c-b98f-3d858101a4e7',
      'ab96f9d0-f40b-42c9-87c4-cc6363b25a4f',
      'af609a81-6dc7-4db8-82c8-36cfcb068b08',
      'c2245c1c-7004-4b2c-9991-400886e92a0a',
    ],
  },
  {
    slug: 'galatadan-bogaza',
    coverId: '72340f6a-eb1c-4176-a448-774f8306f883',
    title: 'Galata’dan Boğaz’a',
    stops: 'Galata Kulesi, Yıldız Parkı, Rumeli Hisarı',
    mode: 'driving',
    placeIds: [
      '72340f6a-eb1c-4176-a448-774f8306f883',
      '3d545e41-1ecf-418f-a51b-968403f0c715',
      'c59c2c04-afba-4fc4-8070-86b55e85e442',
    ],
  },
  {
    slug: 'anadolu-yakasi',
    coverId: 'af5da1d6-03ae-40b0-8e75-15c106f11a79',
    title: 'Anadolu yakası kıyısı',
    stops: 'Kız Kulesi, Beylerbeyi Sarayı, Anadolu Hisarı',
    mode: 'driving',
    placeIds: [
      'af5da1d6-03ae-40b0-8e75-15c106f11a79',
      '979a35da-eb0f-4f21-9ec6-25b903747f36',
      '62ca127c-d721-4977-ba34-22c825545e37',
    ],
  },
]
