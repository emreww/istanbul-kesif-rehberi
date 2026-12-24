export interface Place {
  id: string
  name: string
  address?: string
  latitude: number
  longitude: number
  average_rating: number
  category_id?: number | null
  category_name?: string
  category_icon?: string | null
  distanceFromUser?: number
  district?: string
}

export interface CategoryItem {
  id: number
  name: string
  slug?: string
  icon?: string | null
}

export interface RouteStop {
  id: string
  place: Place
  order: number
  note?: string
}

export type TravelMode = 'driving' | 'walking' | 'transit'
export type LatLng = [number, number]

export interface RouteLeg {
  distanceKm: number
  durationMin: number
  startIdx: number
  endIdx: number
}

export interface RouteResult {
  path: LatLng[]
  legs: RouteLeg[]
  distanceKm: number
  durationMin: number
  approximate: boolean
  mode: TravelMode
}
