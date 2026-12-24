'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Moon, Sun, Sunset, type LucideIcon,
} from 'lucide-react'
import { sunsetLabel } from '@/lib/sunset'

interface Weather {
  temperature: number
  code: number
  isDay: boolean
}

// WMO hava kodları → durum ve o havaya uyan kategori
function describe({ code, temperature, isDay }: Weather): { label: string; Icon: LucideIcon; slug: string; link: string } {
  const kafe = { slug: 'kafe', link: 'Kafelere bak' }
  const restoran = { slug: 'restoran', link: 'Restoranlara bak' }
  if (code >= 95) return { label: 'fırtınalı', Icon: CloudLightning, ...kafe }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'karlı', Icon: CloudSnow, ...kafe }
  if (code >= 51) return { label: 'yağmurlu', Icon: CloudRain, ...(isDay ? { slug: 'muze', link: 'Müzelere bak' } : restoran) }
  if (code === 45 || code === 48) return { label: 'sisli', Icon: CloudFog, ...kafe }
  const clear = code <= 1
  const label = clear ? 'açık' : code === 2 ? 'parçalı bulutlu' : 'bulutlu'
  if (!isDay) return { label, Icon: clear ? Moon : CloudMoon, ...restoran }
  const Icon = clear ? Sun : code === 2 ? CloudSun : Cloud
  return { label, Icon, ...(temperature >= 14 ? { slug: 'park', link: 'Parklara bak' } : kafe) }
}

/** İstanbul'da şu an: gün batımı ve hava tek satırda. Hava alınamazsa yalnızca gün batımı kalır. */
export default function CityNow({ initialNow }: { initialNow: number }) {
  // İlk çizim sunucuyla aynı olsun diye saat sunucudan gelir
  const [now, setNow] = useState(initialNow)
  const [weather, setWeather] = useState<Weather | null>(null)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=41.0082&longitude=28.9784&current=temperature_2m,is_day,weather_code&timezone=Europe%2FIstanbul',
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then(({ current }) =>
        setWeather({ temperature: Math.round(current.temperature_2m), code: current.weather_code, isDay: current.is_day === 1 })
      )
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const info = weather && describe(weather)

  return (
    // Sabit en az yükseklik: hava sonradan gelince alttaki içerik kaymaz
    <p className="flex min-h-[3.5rem] flex-wrap content-center items-center gap-x-5 gap-y-1 text-sm text-white sm:min-h-[2.75rem]">
      <span className="inline-flex items-center gap-2">
        <Sunset className="h-4 w-4 text-secondary-200" strokeWidth={2} />
        <span className="tabular-nums">{sunsetLabel(now)}</span>
      </span>
      {info && weather && (
        <span className="inline-flex items-center gap-2">
          <info.Icon className="h-4 w-4 text-secondary-200" strokeWidth={2} />
          {weather.temperature}°C, {info.label}
          <Link href={`/kesfet?kategori=${info.slug}`} className="py-1 font-semibold underline decoration-white/50 underline-offset-4 hover:decoration-white">
            {info.link}
          </Link>
        </span>
      )}
    </p>
  )
}
