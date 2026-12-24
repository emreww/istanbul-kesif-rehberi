import {
  Archive, AtSign, Ban, Bell, Briefcase, Building2, Calendar, Camera, Car, ChevronLeft, ChevronRight, Check,
  CircleCheck, CircleHelp, CircleX, ClipboardList, Clock, Compass, Crown, Download, FerrisWheel, Flame, Footprints,
  Gem, Globe, Heart, Hourglass, House, Inbox, Landmark, LockOpen, Map, MapPin, Menu, MessageSquare, Music2, Pencil,
  RefreshCw, Search, Sparkles, Sprout, Star, Store, ThumbsUp, TrainFront, Trash2, TrendingUp, TriangleAlert, Trophy,
  User, Users, Wrench, X, Zap, type LucideIcon,
} from 'lucide-react'

const ICONS = {
  alert: TriangleAlert, archive: Archive, at: AtSign, ban: Ban, bell: Bell, briefcase: Briefcase, building: Building2,
  calendar: Calendar, camera: Camera, car: Car, check: Check, compass: Compass, crown: Crown, download: Download,
  error: CircleX, flame: Flame, gem: Gem, globe: Globe, heart: Heart, help: CircleHelp, home: House,
  hourglass: Hourglass, clock: Clock, inbox: Inbox, landmark: Landmark, left: ChevronLeft, list: ClipboardList,
  map: Map, menu: Menu, message: MessageSquare, music: Music2, pencil: Pencil, pin: MapPin, refresh: RefreshCw,
  right: ChevronRight, search: Search, sparkles: Sparkles, sprout: Sprout, star: Star, store: Store, success: CircleCheck,
  like: ThumbsUp, train: TrainFront, trash: Trash2, trend: TrendingUp, trophy: Trophy, unlock: LockOpen, user: User,
  users: Users, walk: Footprints, wheel: FerrisWheel, wrench: Wrench, x: X, zap: Zap,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof ICONS

/** Arayüzdeki tek ikon kaynağı. Boyut yazı boyutuna uyar; yıldız dolu çizilir. */
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const Glyph = ICONS[name]
  return (
    <Glyph
      aria-hidden="true"
      strokeWidth={1.9}
      className={`inline-block h-[1.15em] w-[1.15em] shrink-0 align-[-0.2em] ${name === 'star' ? 'fill-current' : ''} ${className}`}
    />
  )
}
