/**
 * Ana sayfa Hero bölümü için Boğaz Gecesi / Gün Batımı panoramik İstanbul sahnesi
 */
import { useId, type CSSProperties } from 'react'
import {
  Skyline,
  Clouds,
  Glints,
  Gull,
  Ferry,
  ShootingStar,
  DistantFlock,
  FishingBoat,
  WAVE_PATH,
} from './IstanbulArt'
import { ScenePauser } from './ScenePauser'
import { IstanbulGL } from './IstanbulGL'

const STARS: [number, number, number, number][] = [
  [8, 12, 2.8, 0],
  [14, 24, 3.4, 0.7],
  [21, 9, 2.5, 1.3],
  [33, 18, 3.8, 0.4],
  [42, 11, 3.1, 1.9],
  [54, 22, 2.7, 0.9],
  [66, 10, 3.5, 1.5],
  [74, 20, 2.9, 0.2],
  [83, 14, 3.6, 1.1],
  [91, 25, 2.6, 1.7],
]

export function IstanbulScene() {
  const uid = useId().replace(/:/g, '')

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <ScenePauser />
      {/* WebGL gökyüzü + su (başarılı olursa eski .gl-hide katmanları gizlenir) */}
      <IstanbulGL />
      {/* Parıldayan yıldızlar ve kayan yıldızlar */}
      <div className="gl-hide contents">
        {STARS.map(([left, top, dur, delay], i) => (
          <span
            key={i}
            className="scene-star absolute h-[2px] w-[2px] rounded-full bg-[#fff5d6]"
            style={
              {
                left: `${left}%`,
                top: `${top}%`,
                '--dur': `${dur}s`,
                '--delay': `${delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <ShootingStar top="11%" left="22%" delay={3} />
      <ShootingStar top="17%" left="64%" delay={11} />

      {/* Uzaktaki kuş sürüsü */}
      <div className="scene-flock-drift absolute top-[16%] right-[22%] opacity-65">
        <DistantFlock />
      </div>

      {/* Gün batımı güneşi */}
      <div
        className="gl-hide scene-sun absolute bottom-[235px] left-[62%] h-44 w-44 rounded-full md:bottom-[265px] md:h-52 md:w-52"
        style={{
          background:
            'radial-gradient(circle, rgba(255,244,200,0.95) 0%, rgba(255,190,115,0.55) 45%, rgba(255,130,90,0) 72%)',
        }}
      />

      {/* Süzülen bulutlar */}
      <div className="gl-hide contents">
        <Clouds />
      </div>

      {/* Gökyüzünde süzülen martılar */}
      <div
        className="scene-gull top-[18%]"
        style={{ '--dur': '34s', '--delay': '-6s' } as CSSProperties}
      >
        <div className="bob">
          <Gull width={42} delay={-1.7} />
        </div>
      </div>

      <div
        className="scene-gull top-[24%]"
        style={{ '--dur': '40s', '--delay': '-19s' } as CSSProperties}
      >
        <div className="bob">
          <Gull width={32} delay={-4.9} />
        </div>
      </div>

      <div
        className="scene-gull top-[14%]"
        style={{ '--dur': '46s', '--delay': '-28s' } as CSSProperties}
      >
        <div className="bob">
          <Gull width={26} delay={-6.3} />
        </div>
      </div>

      {/* İstanbul Silüeti */}
      <Skyline
        uid={uid}
        className="absolute inset-x-0 bottom-[84px] h-[190px] w-full md:h-[220px]"
      />

      {/* Boğaz Suyu ve Yansıma */}
      <div
        className="gl-water absolute inset-x-0 bottom-0 h-[86px]"
        style={{
          background: 'linear-gradient(to bottom, #163466 0%, #0a2447 100%)',
        }}
      >
        <div className="gl-hide scene-reflect absolute inset-x-0 top-0 h-[76px] w-full">
          <Skyline uid={uid} reflect className="h-full w-full" />
        </div>

        <div className="gl-hide scene-ripple absolute inset-0" />
        <div className="gl-hide contents">
          <Glints centerLeft="62%" count={20} height={68} />
        </div>

        <div className="scene-boat-bob absolute top-[24px] right-[26%] opacity-85">
          <FishingBoat width={58} />
        </div>

        {/* Şehir Hatları Vapuru + peşindeki martı */}
        <div className="scene-ferry top-[4px]">
          <span className="ferry-wake" aria-hidden="true" />
          <div className="relative">
            <Ferry width={190} />
            <div className="bob-slow absolute -top-4 -left-7">
              <Gull width={24} delay={-3.1} />
            </div>
          </div>
        </div>

        {/* Alt dalga geçişi: 3 katman, farklı hız/yön/opaklik → dalga deseni tekrar etmez */}
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="gl-hide scene-wave scene-wave-back absolute inset-x-0 -bottom-1 h-11"
          style={{ '--dur': '29s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#163466" fillOpacity="0.5" />
        </svg>
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="gl-hide scene-wave absolute inset-x-0 -bottom-1 h-10"
          style={{ '--dur': '21s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#0f2d5c" fillOpacity="0.75" />
        </svg>
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="scene-wave absolute inset-x-0 -bottom-1 h-8"
          style={{ '--dur': '16s' } as CSSProperties}
        >
          <path d={WAVE_PATH} fill="#0a2447" />
        </svg>
      </div>
    </div>
  )
}

export default IstanbulScene