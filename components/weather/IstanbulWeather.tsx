'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react'

interface WeatherData {
  temperature: number
  apparentTemperature: number
  weatherCode: number
  isDay: boolean
}

interface WeatherInfo {
  label: string
  Icon: LucideIcon
  tip: string
  category: string
  linkLabel: string
}

const KAFE = { category: 'kafe', linkLabel: 'Kafelere bak' }
const MUZE = { category: 'muze', linkLabel: 'Müzelere bak' }
const PARK = { category: 'park', linkLabel: 'Parklara bak' }
const RESTORAN = { category: 'restoran', linkLabel: 'Restoranlara bak' }

// WMO hava kodları → durum ve o havaya uyan kategori
function getWeatherInfo(code: number, temp: number, isDay: boolean): WeatherInfo {
  if (code >= 95) return { label: 'Fırtınalı', Icon: CloudLightning, tip: 'Sıcak bir kafede fırtınanın geçmesini bekle.', ...KAFE }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: 'Karlı', Icon: CloudSnow, tip: 'Kar manzarasına karşı sıcak bir şeyler iç.', ...KAFE }
  if (code >= 51)
    return isDay
      ? { label: 'Yağmurlu', Icon: CloudRain, tip: 'Yağmur dinene kadar bir müze gez.', ...MUZE }
      : { label: 'Yağmurlu', Icon: CloudRain, tip: 'Yağmurlu akşama uzun bir sofra yakışır.', ...RESTORAN }
  if (code === 45 || code === 48)
    return { label: 'Sisli', Icon: CloudFog, tip: 'Sis dağılana kadar bir kahve molası ver.', ...KAFE }

  const clear = code <= 1
  const label = clear ? 'Açık' : code === 2 ? 'Parçalı bulutlu' : 'Bulutlu'
  if (!isDay) return { label, Icon: clear ? Moon : CloudMoon, tip: 'Akşam yemeği için iyi bir gece.', ...RESTORAN }
  const Icon = clear ? Sun : code === 2 ? CloudSun : Cloud
  if (temp >= 14) return { label, Icon, tip: 'Dışarıda vakit geçirmek için güzel bir gün.', ...PARK }
  return { label, Icon, tip: 'Hava serin; yürüyüş arasına bir kahve sığdır.', ...KAFE }
}

export default function IstanbulWeather() {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=41.0082&longitude=28.9784&current=temperature_2m,apparent_temperature,is_day,weather_code&timezone=Europe%2FIstanbul'
        )
        if (!res.ok) throw new Error('Weather fetch failed')
        const data = await res.json()
        const current = data.current
        setWeather({
          temperature: Math.round(current.temperature_2m),
          apparentTemperature: Math.round(current.apparent_temperature),
          weatherCode: current.weather_code,
          isDay: current.is_day === 1,
        })
      } catch (err) {
        console.warn('Weather fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }, [])

  // Veri gelmezse uydurma sıcaklık yerine hiçbir şey gösterme
  if (!loading && !weather) return null

  if (!weather) {
    return <div className="h-[76px] max-w-xl rounded-2xl bg-ink-950/50 animate-pulse" />
  }

  const info = getWeatherInfo(weather.weatherCode, weather.temperature, weather.isDay)
  const { Icon } = info

  return (
    <div className="max-w-xl flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-ink-950/75 border border-white/20 backdrop-blur-md px-5 py-4">
      <Icon className="w-8 h-8 shrink-0 text-gold-300" strokeWidth={1.6} />
      <div className="flex-1 min-w-[200px]">
        <p className="text-white font-semibold">
          {weather.temperature}°C, {info.label.toLocaleLowerCase('tr-TR')}
          <span className="ml-2 text-xs font-normal text-slate-300">
            hissedilen {weather.apparentTemperature}°C
          </span>
        </p>
        <p className="text-sm text-slate-200 mt-0.5">{info.tip}</p>
      </div>
      <Link
        href={`/kesfet?kategori=${info.category}`}
        className="group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-gold-300 hover:text-white transition-colors"
      >
        {info.linkLabel}
        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" strokeWidth={2} />
      </Link>
    </div>
  )
}
