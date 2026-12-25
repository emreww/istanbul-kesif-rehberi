import {
  Binoculars, BookOpen, Building2, Clapperboard, Coffee, Columns3, Croissant, Dumbbell, FerrisWheel, Flag,
  Gift, Landmark, Martini, MapPinned, MoonStar, Palette, PawPrint, Sandwich, ShoppingBag, Tent, Trees, Utensils, Waves, type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  restoran: Utensils, 'yemek-alani': Utensils, 'fast-food': Sandwich, kafe: Coffee, firin: Croissant,
  'pastane-tatlici': Croissant, bar: Martini, pub: Martini, 'gece-hayati': Martini, 'gece-kulubu': Martini,
  muze: Landmark, 'tarihi-yer': Columns3, 'tarihi-kalinti': Columns3, 'arkeolojik-sit': Columns3, anit: Columns3,
  'anit-mezar': Columns3, kale: Columns3, hisar: Columns3, 'dini-yapi': MoonStar, 'turistik-yer': MapPinned, hamam: Waves, cesme: Waves,
  park: Trees, 'piknik-alani': Trees, 'kamp-alani': Tent, 'karavan-alani': Tent, 'dag-evi': Tent,
  'seyir-terasi': Binoculars, 'gozlem-kulesi': Binoculars, kule: Binoculars, 'deniz-feneri': Binoculars,
  'sanat-galerisi': Palette, 'sanat-eseri': Palette, 'sanat-merkezi': Palette, sinema: Clapperboard, tiyatro: Clapperboard,
  kutuphane: BookOpen, kitabevi: BookOpen, 'hediyelik-esya': Gift, 'alisveris-merkezi': ShoppingBag,
  lunapark: FerrisWheel, 'golf-sahasi': Flag, stadyum: Dumbbell, 'kapali-spor-salonu': Dumbbell,
  'kopek-parki': PawPrint, 'hayvanat-bahcesi': PawPrint,
}

export const categoryIcon = (slug?: string | null): LucideIcon => (slug && ICONS[slug]) || Building2
