'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Props = {
  className?: string
  style?: CSSProperties
  /** true ise sinematik açılış animasyonu oynar (uzaktan Türkiye'ye iniş + pin düşüşü) */
  intro?: boolean
  /** ilk kare çizilince çağrılır; açılış için kalan süreyi (sn) döndürebilir */
  onReady?: () => number | void
  /** intro bittiğinde bir kez çağrılır */
  onDone?: () => void
}

/* ------------------------------------------------------------------ */
/*  Zaman çizelgesi (saniye)                                           */
/* ------------------------------------------------------------------ */
const T_APPROACH0 = 1.6 // kamera yaklaşmaya başlar
const T_APPROACH1 = 4.0 // kamera Türkiye üzerinde
const T_DROP0 = 3.85 // pin düşmeye başlar
const T_IMPACT = 4.7 // pin yere çarpar
const T_END = 5.9 // animasyon biter
/** 5,9 sn'lik kurgu, kurulumdan arta kalan süreye sığacak şekilde hızlandırılır (sn) */
const INTRO_MIN = 1.8
const INTRO_MAX = 2.8

const PALETTE = [0xffc857, 0x4cc9f0, 0x2ec4b6, 0xff7b54, 0xb5838d]

const TURKEY = { lat: 39.1, lon: 34.2 }
const ISTANBUL = { lat: 41.01, lon: 28.97 }
const DELTA = 0.72
const DETAIL = 52 // Akıcı performans için ideal üçgen yoğunluğu (~56 bin üçgen)
const INTRO_DETAIL = 36 // Açılışta kurulum süresini yarıya indirir

const TR_BOUNDS = { minLat: 34.0, maxLat: 44.0, minLon: 24.0, maxLon: 46.0 }

/* ------------------------------------------------------------------ */
/*  Yardımcılar                                                        */
/* ------------------------------------------------------------------ */
const rad = (d: number) => (d * Math.PI) / 180
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const clamp01 = (x: number) => clamp(x, 0, 1)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3)
const easeOutBack = (p: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2)
}

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}
const noise3 = (x: number, y: number, z: number) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const sx = smoothstep(0, 1, x - xi)
  const sy = smoothstep(0, 1, y - yi)
  const sz = smoothstep(0, 1, z - zi)
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz)
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), sx), lerp(c(0, 1, 0), c(1, 1, 0), sx), sy),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), sx), lerp(c(0, 1, 1), c(1, 1, 1), sx), sy),
    sz
  )
}
const fbm = (p: THREE.Vector3, oct = 4) => {
  let a = 0.5
  let f = 1.6
  let v = 0
  for (let i = 0; i < oct; i++) {
    v += a * noise3(p.x * f + 7.3, p.y * f + 2.1, p.z * f + 9.9)
    a *= 0.5
    f *= 2
  }
  return v
}

const toVec = (lat: number, lon: number) =>
  new THREE.Vector3(
    Math.cos(rad(lat)) * Math.sin(rad(lon)),
    Math.sin(rad(lat)),
    Math.cos(rad(lat)) * Math.cos(rad(lon))
  ).normalize()

const latOf = (v: THREE.Vector3) => (Math.asin(clamp(v.y, -1, 1)) * 180) / Math.PI
const lonOf = (v: THREE.Vector3) => (Math.atan2(v.x, v.z) * 180) / Math.PI

function softDot(sharpness = 0.35) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(sharpness, 'rgba(255,255,255,0.6)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

/* ------------------------------------------------------------------ */
/*  Gerçek kıta & ülke verisi (world-atlas) -> Kara maskesi + Sınırlar */
/* ------------------------------------------------------------------ */
type WorldData = {
  sample: (lat: number, lon: number) => number
  isTurkey: (lat: number, lon: number) => boolean
  turkeyRings: [number, number][][]
  neighborRings: [number, number][][]
}

function rasterizeFeatures(
  features: any[],
  w: number,
  h: number,
  minLat: number,
  maxLat: number,
  minLon: number,
  maxLon: number
) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const X = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * w
  const Y = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * h

  ctx.beginPath()
  for (const f of features) {
    const g = f.geometry
    if (!g) continue
    const polys: number[][][][] = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
    for (const poly of polys) {
      for (const ring of poly) {
        ring.forEach(([lon, lat], i) => {
          if (i === 0) ctx.moveTo(X(lon), Y(lat))
          else ctx.lineTo(X(lon), Y(lat))
        })
        ctx.closePath()
      }
    }
  }
  ctx.fillStyle = '#fff'
  ctx.fill('evenodd')
  return ctx.getImageData(0, 0, w, h).data
}

async function buildWorldData(): Promise<WorldData> {
  const [landMod, countriesMod, tj] = await Promise.all([
    import('world-atlas/land-50m.json'),
    import('world-atlas/countries-50m.json'),
    import('topojson-client'),
  ])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const landTopo: any = (landMod as any).default ?? landMod
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const landFc: any = tj.feature(landTopo, landTopo.objects.land)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const landFeatures: any[] = landFc.type === 'FeatureCollection' ? landFc.features : [landFc]

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const countriesTopo: any = (countriesMod as any).default ?? countriesMod
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const countriesFc: any = tj.feature(countriesTopo, countriesTopo.objects.countries)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const countryFeatures: any[] = countriesFc.features ?? []

  const turkeyFeatures = countryFeatures.filter(
    (f) => String(f.id) === '792' || f.properties?.name === 'Turkey'
  )
  const turkeyRings: [number, number][][] = []
  const neighborRings: [number, number][][] = []

  const extractRings = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    feats: any[],
    target: [number, number][][],
    filterRegional = false
  ) => {
    for (const f of feats) {
      const g = f.geometry
      if (!g) continue
      const polys: number[][][][] = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
      for (const poly of polys) {
        const outer = poly[0] as [number, number][]
        if (!outer || outer.length < 3) continue
        if (filterRegional) {
          const near = outer.some(
            ([lon, lat]) => lon >= 18 && lon <= 50 && lat >= 31 && lat <= 47
          )
          if (!near) continue
        }
        target.push(outer)
      }
    }
  }

  extractRings(turkeyFeatures, turkeyRings, false)
  extractRings(
    countryFeatures.filter((f) => String(f.id) !== '792' && f.properties?.name !== 'Turkey'),
    neighborRings,
    true
  )

  const W = 2048
  const H = 1024
  const globalData = rasterizeFeatures(landFeatures, W, H, -90, 90, -180, 180)

  const TW = 1024
  const TH = 512
  const trLandData = rasterizeFeatures(
    landFeatures,
    TW,
    TH,
    TR_BOUNDS.minLat,
    TR_BOUNDS.maxLat,
    TR_BOUNDS.minLon,
    TR_BOUNDS.maxLon
  )
  const trCountryData = rasterizeFeatures(
    turkeyFeatures,
    TW,
    TH,
    TR_BOUNDS.minLat,
    TR_BOUNDS.maxLat,
    TR_BOUNDS.minLon,
    TR_BOUNDS.maxLon
  )

  return {
    turkeyRings,
    neighborRings,
    isTurkey: (lat, lon) => {
      const normLon = ((((lon + 180) % 360) + 360) % 360) - 180
      if (
        lat < TR_BOUNDS.minLat ||
        lat > TR_BOUNDS.maxLat ||
        normLon < TR_BOUNDS.minLon ||
        normLon > TR_BOUNDS.maxLon
      ) {
        return false
      }
      const tx = clamp(
        Math.floor(((normLon - TR_BOUNDS.minLon) / (TR_BOUNDS.maxLon - TR_BOUNDS.minLon)) * TW),
        0,
        TW - 1
      )
      const ty = clamp(
        Math.floor(((TR_BOUNDS.maxLat - lat) / (TR_BOUNDS.maxLat - TR_BOUNDS.minLat)) * TH),
        0,
        TH - 1
      )
      return trCountryData[(ty * TW + tx) * 4 + 3] > 127
    },
    sample: (lat, lon) => {
      const normLon = ((((lon + 180) % 360) + 360) % 360) - 180
      if (
        lat >= TR_BOUNDS.minLat &&
        lat <= TR_BOUNDS.maxLat &&
        normLon >= TR_BOUNDS.minLon &&
        normLon <= TR_BOUNDS.maxLon
      ) {
        const tx = clamp(
          Math.floor(((normLon - TR_BOUNDS.minLon) / (TR_BOUNDS.maxLon - TR_BOUNDS.minLon)) * TW),
          0,
          TW - 1
        )
        const ty = clamp(
          Math.floor(((TR_BOUNDS.maxLat - lat) / (TR_BOUNDS.maxLat - TR_BOUNDS.minLat)) * TH),
          0,
          TH - 1
        )
        return trLandData[(ty * TW + tx) * 4 + 3] > 127 ? 1 : 0
      }

      const l = Math.min(W - 1, Math.floor(((normLon + 180) / 360) * W))
      const y = clamp(Math.floor(((90 - clamp(lat, -90, 90)) / 180) * H), 0, H - 1)
      return globalData[(y * W + l) * 4 + 3] > 127 ? 1 : 0
    },
  }
}

/* ------------------------------------------------------------------ */
/*  Pin modeli                                                         */
/* ------------------------------------------------------------------ */
function makePin(color: number, featured = false) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.1,
    flatShading: true,
    emissive: color,
    emissiveIntensity: featured ? 0.22 : 0.16,
  })
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), mat)
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 20), mat)
  tip.rotation.x = Math.PI
  tip.position.y = -0.085
  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.023, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  )
  dot.position.z = 0.046
  const inner = new THREE.Group()
  head.castShadow = true
  tip.castShadow = true
  inner.add(head, tip, dot)

  let haloRing: THREE.Mesh | null = null
  if (featured) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      metalness: 0.85,
      roughness: 0.2,
      emissive: 0xffb703,
      emissiveIntensity: 0.22,
    })
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 10, 24), goldMat)
    bezel.position.z = 0.048
    inner.add(bezel)

    haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.003, 8, 32), goldMat)
    haloRing.rotation.x = Math.PI / 2
    haloRing.position.y = -0.02
    inner.add(haloRing)
  }

  const holder = new THREE.Group()
  holder.add(inner)
  return { holder, inner, haloRing }
}

/* ------------------------------------------------------------------ */
/*  Sahne                                                              */
/* ------------------------------------------------------------------ */
function createScene(
  el: HTMLElement,
  world: WorldData,
  intro: boolean,
  reduce: boolean,
  done: () => void,
  onReady: () => number | void
) {
  const textures: THREE.Texture[] = []
  const dotTex = softDot(0.35)
  const crispDotTex = softDot(0.18)
  textures.push(dotTex, crispDotTex)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60)

  // Standart derinlik tamponu + sabit DPR: animasyon sırasında ekran git-gel yapmaz
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  })
  const pr = Math.min(window.devicePixelRatio || 1, intro ? 1.5 : 2)
  renderer.setPixelRatio(pr)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.domElement.style.display = 'block'
  el.appendChild(renderer.domElement)

  // Arka plan: derin gece mavisi uzay gradyanı
  const bgCanvas = document.createElement('canvas')
  bgCanvas.width = bgCanvas.height = 512
  const bgc = bgCanvas.getContext('2d')!
  const bgGrad = bgc.createRadialGradient(256, 245, 0, 256, 256, 362)
  bgGrad.addColorStop(0, '#163f7a')
  bgGrad.addColorStop(0.4, '#0c264f')
  bgGrad.addColorStop(0.75, '#06142c')
  bgGrad.addColorStop(1, '#030917')
  bgc.fillStyle = bgGrad
  bgc.fillRect(0, 0, 512, 512)
  const bgTex = new THREE.CanvasTexture(bgCanvas)
  bgTex.colorSpace = THREE.SRGBColorSpace
  textures.push(bgTex)
  scene.background = bgTex

  // Sonradan işleme: samples: 0 (MSAA çakışmasını önler, antialias aktif kalır)
  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
  )
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.25, 0.45, 1.32)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  // Işık kurgusu
  scene.add(new THREE.HemisphereLight(0xdcebff, 0x151e3d, 0.95))
  const sun = new THREE.DirectionalLight(0xfff0d4, 2.05)
  sun.position.set(3.2, 2.6, 4.1)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  const shCam = sun.shadow.camera
  shCam.left = -1.5
  shCam.right = 1.5
  shCam.top = 1.5
  shCam.bottom = -1.5
  shCam.near = 1
  shCam.far = 10
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.02
  scene.add(sun)

  const nightFill = new THREE.DirectionalLight(0x3a6ea5, 0.35)
  nightFill.position.set(-2.5, -2.0, -3.5)
  scene.add(nightFill)

  const rim = new THREE.DirectionalLight(0x8fa8ff, 0.85)
  rim.position.set(-4, 1.2, -3)
  scene.add(rim)

  /* ---------- Arazi (sadeleştirilmiş yükselti, net kara/deniz ayrımı) ---------- */
  const cover = (lat: number, lon: number) => {
    const inTr =
      lat >= TR_BOUNDS.minLat &&
      lat <= TR_BOUNDS.maxLat &&
      lon >= TR_BOUNDS.minLon &&
      lon <= TR_BOUNDS.maxLon
    const d = inTr ? 0.22 : 0.65
    const dl = d / Math.max(0.25, Math.cos(rad(lat)))
    return (
      (world.sample(lat, lon) * 3 +
        world.sample(lat + d, lon) +
        world.sample(lat - d, lon) +
        world.sample(lat, lon + dl) +
        world.sample(lat, lon - dl)) /
      7
    )
  }
  const shelf = (lat: number, lon: number) => {
    let n = 0
    const r = 2.4
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4
      const dl = r / Math.max(0.25, Math.cos(rad(lat)))
      n += world.sample(lat + Math.sin(a) * r, lon + Math.cos(a) * dl)
    }
    return n / 8
  }

  const tmp = new THREE.Vector3()
  const mountainNoise = (v: THREE.Vector3) => fbm(tmp.copy(v).multiplyScalar(2.3), 4)
  const elevFrom = (cv: number, m: number) =>
    smoothstep(0.36, 0.78, cv) * (0.008 + Math.max(0, m - 0.46) * 0.14)
  const elevAt = (v: THREE.Vector3) =>
    elevFrom(cover(latOf(v), lonOf(v)), mountainNoise(v))

  let base: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, intro ? INTRO_DETAIL : DETAIL)
  base.deleteAttribute('normal')
  base.deleteAttribute('uv')
  base = mergeVertices(base, 1e-5)
  const bpos = base.attributes.position
  const bindex = base.index!
  const uCount = bpos.count
  const uCov = new Float32Array(uCount)
  const uM = new Float32Array(uCount)
  const v = new THREE.Vector3()
  for (let i = 0; i < uCount; i++) {
    v.fromBufferAttribute(bpos, i).normalize()
    const cv = cover(latOf(v), lonOf(v))
    const m = mountainNoise(v)
    uCov[i] = cv
    uM[i] = m
    v.multiplyScalar(1 + elevFrom(cv, m) - 0.012 * (1 - smoothstep(0.36, 0.78, cv)))
    bpos.setXYZ(i, v.x, v.y, v.z)
  }
  const geo = base.toNonIndexed()
  const pos = geo.attributes.position
  const count = pos.count
  const covs = new Float32Array(count)
  const ms = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const ix = bindex.getX(i)
    covs[i] = uCov[ix]
    ms[i] = uM[ix]
  }
  base.dispose()

  const C = {
    deep: new THREE.Color(0x13448f),
    mid: new THREE.Color(0x287ed0),
    shallow: new THREE.Color(0x45cad4),
    ice: new THREE.Color(0xe3f3ff),
    grass: new THREE.Color(0x54b447),
    trLand: new THREE.Color(0x68c656), // Türkiye'yi komşulardan ayıran canlı yeşil-zeytin taban
    forest: new THREE.Color(0x267032),
    jungle: new THREE.Color(0x195e32),
    steppe: new THREE.Color(0xa6b25e),
    sand: new THREE.Color(0xe2bb70),
    sand2: new THREE.Color(0xc99a52),
    olive: new THREE.Color(0x859845),
    tundra: new THREE.Color(0x8c9a6a),
    rock: new THREE.Color(0x7e705f),
    snow: new THREE.Color(0xf7fbff),
  }
  const out = new THREE.Color()
  const faceColor = (c: THREE.Vector3, cv: number, m: number) => {
    const lat = latOf(c)
    const lon = lonOf(c)
    const al = Math.abs(lat)
    if (cv < 0.5) {
      const s = clamp01(shelf(lat, lon) * 1.75 + cv * 1.35)
      if (s < 0.5) out.copy(C.deep).lerp(C.mid, s * 2)
      else out.copy(C.mid).lerp(C.shallow, (s - 0.5) * 2)
      if (al > 72) out.lerp(C.ice, clamp01((al - 72) / 8))
    } else {
      const e = Math.max(0, m - 0.46)
      const inTurkey = world.isTurkey(lat, lon)
      tmp.copy(c).multiplyScalar(1.5).addScalar(3.1)
      const w = fbm(tmp, 4)
      out.copy(inTurkey ? C.trLand : C.grass).lerp(C.forest, clamp01((w - 0.38) * 3.1))
      if (al < 12 && w > 0.5) out.lerp(C.jungle, 0.72)
      if (al > 32 && al < 45 && w < 0.56) {
        out.lerp(w < 0.46 ? C.steppe : C.olive, inTurkey ? 0.34 : 0.52)
      }
      if (!inTurkey && al > 12 && al < 36 && w < 0.45) {
        out.copy(C.sand).lerp(C.sand2, clamp01((0.45 - w) * 6))
      }
      if (al > 52) out.lerp(C.tundra, clamp01((al - 52) / 12))
      if (e > 0.09) out.lerp(C.rock, clamp01((e - 0.09) * 5.8))
      out.lerp(C.snow, Math.max(clamp01((al - 64) / 6), clamp01((e - 0.26) * 7.5)))
    }
    out.offsetHSL(0, 0, (hash(c.x * 91, c.y * 57, c.z * 33) - 0.5) * 0.04)
    return out
  }

  const colors = new Float32Array(count * 3)
  const fc = new THREE.Vector3()
  for (let i = 0; i < count; i += 3) {
    fc.set(0, 0, 0)
    for (let k = 0; k < 3; k++) fc.add(v.fromBufferAttribute(pos, i + k))
    fc.normalize()
    const cv = (covs[i] + covs[i + 1] + covs[i + 2]) / 3
    const mAvg = (ms[i] + ms[i + 1] + ms[i + 2]) / 3
    const col = faceColor(fc, cv, mAvg)
    for (let k = 0; k < 3; k++) col.toArray(colors, (i + k) * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const globe = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.86 })
  )
  globe.receiveShadow = true

  // Çift katmanlı atmosfer
  const atmoInner = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 72, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'varying vec3 n; void main(){ float i = pow(0.68 - dot(n, vec3(0.,0.,1.)), 2.6); gl_FragColor = vec4(0.55,0.78,1.0,1.0)*i*0.5; }',
    })
  )
  const atmoOuter = new THREE.Mesh(
    new THREE.SphereGeometry(1.16, 72, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'varying vec3 n; void main(){ float i = pow(0.60 - dot(n, vec3(0.,0.,1.)), 3.2); gl_FragColor = vec4(0.28,0.56,1.0,1.0)*i*1.05; }',
    })
  )

  const pivot = new THREE.Group()
  const spin = new THREE.Group()
  spin.add(globe)

  // Okyanus yüzeyi
  const ocean = new THREE.Mesh(
    new THREE.SphereGeometry(1.0015, 96, 72),
    new THREE.MeshPhysicalMaterial({
      color: 0x1b6fc2,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      roughness: 0.26,
      metalness: 0,
      specularIntensity: 0.55,
    })
  )
  ocean.renderOrder = 1
  spin.add(ocean)

  /* ---------- Türkiye & Komşu Ülke Sınır Çizgileri ---------- */
  const buildBoundaryLines = (
    rings: [number, number][][],
    lift: number,
    color: number,
    opacity: number
  ) => {
    const segPts: number[] = []
    const pA = new THREE.Vector3()
    const pB = new THREE.Vector3()
    for (const ring of rings) {
      for (let i = 0; i < ring.length - 1; i++) {
        const [lon1, lat1] = ring[i]
        const [lon2, lat2] = ring[i + 1]
        pA.copy(toVec(lat1, lon1))
        pB.copy(toVec(lat2, lon2))
        pA.multiplyScalar(1 + elevAt(pA) + lift)
        pB.multiplyScalar(1 + elevAt(pB) + lift)
        segPts.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z)
      }
    }
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(segPts, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    })
    const lines = new THREE.LineSegments(lineGeo, lineMat)
    lines.renderOrder = 2
    return { lines, lineMat }
  }

  const { lines: neighborLines } = buildBoundaryLines(world.neighborRings, 0.004, 0x9ec5fe, 0.28)
  const { lines: turkeyLines, lineMat: turkeyBorderMat } = buildBoundaryLines(
    world.turkeyRings,
    0.0055,
    0xffe082,
    0.95
  )
  spin.add(neighborLines, turkeyLines)

  /* ---------- Şehir ışıkları ---------- */
  const cityLightPts: number[] = []
  const cityLightCols: number[] = []
  const clColor = new THREE.Color()
  const clDir = new THREE.Vector3()
  const hubs = [
    { lat: 41.01, lon: 28.97, r: 1.5, count: 65 },
    { lat: 40.4, lon: 29.5, r: 1.7, count: 30 },
    { lat: 39.93, lon: 32.85, r: 2.2, count: 30 },
    { lat: 38.42, lon: 27.14, r: 2.0, count: 30 },
    { lat: 36.89, lon: 30.71, r: 2.1, count: 25 },
    { lat: 48.85, lon: 2.35, r: 7.5, count: 85 },
    { lat: 40.71, lon: -74.0, r: 8.5, count: 65 },
    { lat: 35.68, lon: 139.7, r: 5.5, count: 50 },
    { lat: 25.2, lon: 55.3, r: 5.0, count: 35 },
  ]
  for (const h of hubs) {
    for (let k = 0; k < h.count; k++) {
      const ang = Math.random() * Math.PI * 2
      const dist = Math.pow(Math.random(), 0.72) * h.r
      const lat = h.lat + Math.sin(ang) * dist
      const lon = h.lon + (Math.cos(ang) * dist) / Math.max(0.3, Math.cos(rad(lat)))
      if (world.sample(lat, lon) > 0.5) {
        clDir.copy(toVec(lat, lon))
        const r = 1 + elevAt(clDir) + 0.004
        cityLightPts.push(clDir.x * r, clDir.y * r, clDir.z * r)
        clColor.setHex(k % 3 === 0 ? 0xffe49e : 0xffb74d).multiplyScalar(1.2)
        cityLightCols.push(clColor.r, clColor.g, clColor.b)
      }
    }
  }
  const cityLightGeo = new THREE.BufferGeometry()
  cityLightGeo.setAttribute('position', new THREE.Float32BufferAttribute(cityLightPts, 3))
  cityLightGeo.setAttribute('color', new THREE.Float32BufferAttribute(cityLightCols, 3))
  const cityLightMat = new THREE.PointsMaterial({
    size: 0.0095,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  spin.add(new THREE.Points(cityLightGeo, cityLightMat))

  /* ---------- Türkiye içi keşif rotaları ---------- */
  const trSpots = [
    { lat: 39.93, lon: 32.85 }, // Ankara
    { lat: 38.42, lon: 27.14 }, // İzmir
    { lat: 36.89, lon: 30.71 }, // Antalya
    { lat: 38.64, lon: 34.83 }, // Kapadokya
    { lat: 41.0, lon: 39.72 }, // Trabzon
  ]
  const istVec = toVec(ISTANBUL.lat, ISTANBUL.lon)
  const trArcs = trSpots.map((spSpot) => {
    const targetV = toVec(spSpot.lat, spSpot.lon)
    const ang = targetV.angleTo(istVec)
    const pts: THREE.Vector3[] = []
    for (let s = 0; s <= 28; s++) {
      const u = s / 28
      const w1 = Math.sin((1 - u) * ang) / Math.sin(ang)
      const w2 = Math.sin(u * ang) / Math.sin(ang)
      const p = targetV.clone().multiplyScalar(w1).add(istVec.clone().multiplyScalar(w2)).normalize()
      p.multiplyScalar(1 + elevAt(p) + 0.0065 + Math.sin(Math.PI * u) * 0.022)
      pts.push(p)
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const g = new THREE.TubeGeometry(curve, 32, 0.0018, 5, false)
    const m = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffd166).multiplyScalar(1.25),
      transparent: true,
      opacity: 0,
    })
    spin.add(new THREE.Mesh(g, m))
    return { g, m, total: 32 * 5 * 6 }
  })

  pivot.add(spin)
  const floatGroup = new THREE.Group()
  floatGroup.add(pivot, atmoInner, atmoOuter)
  scene.add(floatGroup)

  /* ---------- Bulutlar (Türkiye üzeri tamamen açık) ---------- */
  const cloudsLow = new THREE.Group()
  const cloudsHigh = new THREE.Group()
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    flatShading: true,
    roughness: 1,
    transparent: true,
    opacity: 0.82,
  })
  const cirrusMat = new THREE.MeshStandardMaterial({
    color: 0xe6f0ff,
    flatShading: true,
    roughness: 1,
    transparent: true,
    opacity: 0.4,
  })
  const up = new THREE.Vector3(0, 1, 0)
  const trCenterVec = toVec(TURKEY.lat, TURKEY.lon)
  for (let i = 0; i < 48; i++) {
    const dir = new THREE.Vector3().randomDirection()
    if (dir.angleTo(trCenterVec) < 0.36) continue

    const isHigh = i % 3 === 0
    const cluster = new THREE.Group()
    const parts = isHigh ? 2 : 3 + Math.floor(Math.random() * 2)
    for (let k = 0; k < parts; k++) {
      const m = new THREE.Mesh(
        new THREE.IcosahedronGeometry(isHigh ? 0.032 : 0.023 + Math.random() * 0.024, 0),
        isHigh ? cirrusMat : cloudMat
      )
      m.position.set(
        (k - parts / 2) * (isHigh ? 0.055 : 0.036),
        Math.random() * 0.008,
        (Math.random() - 0.5) * 0.026
      )
      m.scale.set(isHigh ? 2.2 : 1.55, isHigh ? 0.28 : 0.52, isHigh ? 0.85 : 1.05)
      m.castShadow = !isHigh
      cluster.add(m)
    }
    cluster.position.copy(dir).multiplyScalar(isHigh ? 1.09 : 1.062)
    cluster.quaternion.setFromUnitVectors(up, dir)
    if (isHigh) cloudsHigh.add(cluster)
    else cloudsLow.add(cluster)
  }
  pivot.add(cloudsLow, cloudsHigh)

  /* ---------- Yörüngeler + uydular + kozmik toz halkası ---------- */
  const orbits = new THREE.Group()
  floatGroup.add(orbits)
  const orbitMats: THREE.Material[] = []
  const orbitCfg = [
    { r: 1.48, tilt: [0.5, 0, 0.3], speed: 0.55, color: PALETTE[0], body: 'octa' },
    { r: 1.76, tilt: [-0.6, 0.4, 0.2], speed: -0.38, color: PALETTE[1], body: 'tetra' },
    { r: 2.04, tilt: [0.2, 0, -0.7], speed: 0.3, color: PALETTE[2], body: 'ico' },
    { r: 1.34, tilt: [1.1, 0.2, 0], speed: 0.7, color: PALETTE[3], body: 'cone' },
    { r: 1.9, tilt: [-1.0, -0.3, 0.4], speed: -0.25, color: PALETTE[4], body: 'octa' },
  ]
  const arms = orbitCfg.map((o) => {
    const g = new THREE.Group()
    g.rotation.set(o.tilt[0], o.tilt[1], o.tilt[2])
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * o.r, 0, Math.sin(a) * o.r))
    }
    const lm = new THREE.LineBasicMaterial({ color: o.color, transparent: true, opacity: 0.38 })
    orbitMats.push(lm)
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm))
    const arm = new THREE.Group()
    const bg =
      o.body === 'octa'
        ? new THREE.OctahedronGeometry(0.055)
        : o.body === 'tetra'
          ? new THREE.TetrahedronGeometry(0.065)
          : o.body === 'ico'
            ? new THREE.IcosahedronGeometry(0.055, 0)
            : new THREE.ConeGeometry(0.045, 0.11, 5)
    const bm = new THREE.MeshStandardMaterial({
      color: o.color,
      emissive: o.color,
      emissiveIntensity: 0.65,
      flatShading: true,
      transparent: true,
    })
    orbitMats.push(bm)
    const body = new THREE.Mesh(bg, bm)
    body.position.x = o.r
    arm.add(body)
    g.add(arm)
    orbits.add(g)
    return { arm, body, speed: o.speed }
  })

  const DN = 220
  const dp = new Float32Array(DN * 3)
  const dc = new Float32Array(DN * 3)
  const tc = new THREE.Color()
  for (let i = 0; i < DN; i++) {
    const a = Math.random() * Math.PI * 2
    const radDist = 1.38 + Math.random() * 0.72
    const yOff = (Math.random() - 0.5) * 0.14
    dp[i * 3] = Math.cos(a) * radDist
    dp[i * 3 + 1] = yOff
    dp[i * 3 + 2] = Math.sin(a) * radDist
    tc.setHex(i % 2 === 0 ? 0xffd166 : 0x72efdd).multiplyScalar(1.2).toArray(dc, i * 3)
  }
  const dgeo = new THREE.BufferGeometry()
  dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  dgeo.setAttribute('color', new THREE.BufferAttribute(dc, 3))
  const dustMat = new THREE.PointsMaterial({
    size: 0.022,
    map: crispDotTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const cosmicBelt = new THREE.Points(dgeo, dustMat)
  cosmicBelt.rotation.set(0.38, 0, -0.25)
  orbits.add(cosmicBelt)

  /* ---------- Konfeti ---------- */
  const N = 380
  const cp = new Float32Array(N * 3)
  const cc = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    const d = new THREE.Vector3().randomDirection().multiplyScalar(1.35 + Math.random() * 2.2)
    d.toArray(cp, i * 3)
    tc.setHex(PALETTE[i % PALETTE.length]).multiplyScalar(1.3).toArray(cc, i * 3)
  }
  const cgeo = new THREE.BufferGeometry()
  cgeo.setAttribute('position', new THREE.BufferAttribute(cp, 3))
  cgeo.setAttribute('color', new THREE.BufferAttribute(cc, 3))
  const confettiMat = new THREE.PointsMaterial({
    size: 0.044,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const confetti = new THREE.Points(cgeo, confettiMat)
  floatGroup.add(confetti)

  /* ---------- Nebula + yıldızlar + meteorlar ---------- */
  const nebulae = [
    { c: 0x1d4ed8, p: [-3.2, 1.4, -4.5], s: 10 },
    { c: 0xd97706, p: [3.4, -1.1, -5.2], s: 9.5 },
    { c: 0x0891b2, p: [0.4, 2.8, -6.2], s: 10 },
  ].map((n) => {
    const m = new THREE.SpriteMaterial({
      map: dotTex,
      color: n.c,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const s = new THREE.Sprite(m)
    s.position.set(n.p[0], n.p[1], n.p[2])
    s.scale.setScalar(n.s)
    scene.add(s)
    return m
  })

  const makeStarField = (countStars: number, minR: number, maxR: number, size: number, op: number) => {
    const sp = new Float32Array(countStars * 3)
    const sc = new Float32Array(countStars * 3)
    for (let i = 0; i < countStars; i++) {
      new THREE.Vector3()
        .randomDirection()
        .multiplyScalar(minR + Math.random() * (maxR - minR))
        .toArray(sp, i * 3)
      tc.setHex(i % 4 === 0 ? PALETTE[i % PALETTE.length] : 0xdbe6ff).toArray(sc, i * 3)
    }
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3))
    sg.setAttribute('color', new THREE.BufferAttribute(sc, 3))
    const sm = new THREE.PointsMaterial({
      size,
      map: crispDotTex,
      vertexColors: true,
      transparent: true,
      opacity: op,
      depthWrite: false,
    })
    const pts = new THREE.Points(sg, sm)
    scene.add(pts)
    return pts
  }
  const farStars = makeStarField(480, 11, 16, 0.055, 0.72)
  const nearStars = makeStarField(180, 6.5, 10.5, 0.082, 0.88)

  const meteors = Array.from({ length: 4 }, (_, i) => {
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.9, 0.28, 0),
    ])
    g.setAttribute(
      'color',
      new THREE.BufferAttribute(new Float32Array([1.8, 1.7, 1.25, 0, 0, 0]), 3)
    )
    const m = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const line = new THREE.Line(g, m)
    line.visible = false
    scene.add(line)
    return {
      line,
      t0: 0.4 + i * 0.95,
      period: 4.4,
      y: 1.3 + Math.random() * 2.0,
    }
  })

  /* ---------- Dünya şehir pinleri + rota yayları ---------- */
  const cities = [
    { lat: 48.85, lon: 2.35 },
    { lat: 40.71, lon: -74.0 },
    { lat: 35.68, lon: 139.7 },
    { lat: 25.2, lon: 55.3 },
    { lat: -33.86, lon: 151.2 },
    { lat: -23.55, lon: -46.6 },
  ]
  const surfaceR = (n: THREE.Vector3) => 1 + elevAt(n) + 0.006
  const istN = toVec(ISTANBUL.lat, ISTANBUL.lon)

  const cityPins = cities.map((c, i) => {
    const n = toVec(c.lat, c.lon)
    const { holder, inner } = makePin(PALETTE[i % PALETTE.length])
    holder.position.copy(n).multiplyScalar(surfaceR(n))
    holder.quaternion.setFromUnitVectors(up, n)
    inner.position.y = 0.15
    spin.add(holder)
    return { holder, inner, base: 0.75, phase: i * 1.3 }
  })

  const ARC_SEG = 64
  const ARC_RAD = 5
  const arcs = cities.map((c, i) => {
    const a = toVec(c.lat, c.lon)
    const ang = a.angleTo(istN)
    const lift = 0.1 + 0.25 * (ang / Math.PI)
    const pts: THREE.Vector3[] = []
    for (let s = 0; s <= 48; s++) {
      const u = s / 48
      const w1 = Math.sin((1 - u) * ang) / Math.sin(ang)
      const w2 = Math.sin(u * ang) / Math.sin(ang)
      const p = a.clone().multiplyScalar(w1).add(istN.clone().multiplyScalar(w2)).normalize()
      p.multiplyScalar(1.02 + Math.sin(Math.PI * u) * lift)
      pts.push(p)
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const g = new THREE.TubeGeometry(curve, ARC_SEG, 0.0045, ARC_RAD, false)
    const col = PALETTE[(i + 1) % PALETTE.length]
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 })
    m.color.multiplyScalar(1.3)
    const mesh = new THREE.Mesh(g, m)
    spin.add(mesh)
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.6, 1.3) })
    )
    spin.add(head)
    return { g, curve, head, total: ARC_SEG * ARC_RAD * 6 }
  })

  /* ---------- İstanbul'a düşen ana pin & keşif radarı ---------- */
  const IST_SCALE = 1.1
  const REST_Y = 0.15
  let fallH = 0.78 / IST_SCALE
  const istR = surfaceR(istN)
  const { holder: istHolder, inner: istInner, haloRing } = makePin(0xe5383b, true)
  istHolder.position.copy(istN).multiplyScalar(istR)
  istHolder.quaternion.setFromUnitVectors(up, istN)
  istHolder.scale.setScalar(0)
  spin.add(istHolder)

  const normalQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), istN)
  const groundPos = istN.clone().multiplyScalar(istR + 0.003)

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.07, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false })
  )
  shadow.position.copy(groundPos)
  shadow.quaternion.copy(normalQ)
  spin.add(shadow)

  const makeRing = (color: number) => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1, 48),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(1.4),
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    m.position.copy(groundPos)
    m.quaternion.copy(normalQ)
    spin.add(m)
    return m
  }
  const ringA = makeRing(0xffd166)
  const ringB = makeRing(0xff6b6b)
  const beaconRing = makeRing(0xffc857)

  const BN = 48
  const bp = new Float32Array(BN * 3)
  const bc = new Float32Array(BN * 3)
  const tangent = new THREE.Vector3()
  const bursts = Array.from({ length: BN }, (_, i) => {
    tangent.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
    tangent.addScaledVector(istN, -tangent.dot(istN)).normalize()
    tc.setHex(PALETTE[i % PALETTE.length]).multiplyScalar(1.4).toArray(bc, i * 3)
    return { td: tangent.clone(), sp: 0.12 + Math.random() * 0.22, su: 0.35 + Math.random() * 0.5 }
  })
  const bgeo = new THREE.BufferGeometry()
  bgeo.setAttribute('position', new THREE.BufferAttribute(bp, 3))
  bgeo.setAttribute('color', new THREE.BufferAttribute(bc, 3))
  const burstMat = new THREE.PointsMaterial({
    size: 0.034,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const burst = new THREE.Points(bgeo, burstMat)
  burst.frustumCulled = false
  spin.add(burst)

  /* ---------- Kamera yolu ---------- */
  const FINAL_X = rad(TURKEY.lat) - DELTA
  const FINAL_Y = -rad(TURKEY.lon)
  const turkeyPos = new THREE.Vector3(0, Math.sin(DELTA), Math.cos(DELTA))
  const camFar = new THREE.Vector3(0, 0.5, 8)
  const camFinal = new THREE.Vector3()
  const lookFinal = new THREE.Vector3()
  const camPos = new THREE.Vector3()
  const look = new THREE.Vector3()
  const origin = new THREE.Vector3(0, 0, 0)
  let idleZ = 4.4

  /* ---------- Güncelleme ---------- */
  const target = { x: 0, y: 0 }
  const burstPos = new THREE.Vector3()

  const update = (t: number) => {
    nebulae.forEach((m, i) => {
      m.opacity = 0.15 * smoothstep(0, 1.2, t - i * 0.2)
    })
    farStars.rotation.y = t * 0.008
    nearStars.rotation.y = t * 0.018
    nearStars.rotation.x = Math.sin(t * 0.05) * 0.03

    cityLightMat.opacity = 0.65 + 0.12 * Math.sin(t * 2.2)

    meteors.forEach((m) => {
      const ph = t - m.t0
      const k = intro ? ph : ((ph % m.period) + m.period) % m.period
      const active = ph >= 0 && k < 0.85 && (!intro || t < 3.4)
      m.line.visible = active
      if (active) {
        m.line.position.set(5.6 - k * 7.6, m.y - k * 2.2, -2.2)
        ;(m.line.material as THREE.LineBasicMaterial).opacity = Math.sin((k / 0.85) * Math.PI)
      }
    })

    const orbitFade = intro ? 1 - smoothstep(2.4, 3.6, t) : 1
    orbits.visible = orbitFade > 0.01
    const orbitIn = intro ? smoothstep(0.1, 0.9, t) : 1
    orbitMats.forEach((m, i) => {
      ;(m as THREE.Material & { opacity: number }).opacity = (i % 2 === 0 ? 0.38 : 1) * orbitFade * orbitIn
    })
    dustMat.opacity = 0.52 * orbitFade * orbitIn
    cosmicBelt.rotation.y = t * 0.08
    arms.forEach((a, i) => {
      a.arm.rotation.y = t * a.speed + i
      a.body.rotation.x = t * 1.4
      a.body.rotation.y = t * 1.1
    })

    const burstK = intro ? lerp(0.25, 1, easeOutCubic(clamp01(t / 1.4))) : 1
    const spread = intro ? 1 + smoothstep(2.4, 3.8, t) * 1.5 : 1
    confetti.scale.setScalar(burstK * spread)
    confetti.rotation.y = t * 0.15
    confetti.rotation.x = t * 0.05
    confettiMat.opacity = (intro ? 0.8 * (1 - smoothstep(2.4, 3.6, t)) : 0.55) * (0.8 + 0.2 * Math.sin(t * 3))
    confetti.visible = confettiMat.opacity > 0.01

    cloudsLow.rotation.y = t * 0.036
    cloudsHigh.rotation.y = t * 0.052

    cityPins.forEach((p, i) => {
      const k = intro ? clamp01((t - 0.4 - i * 0.12) / 0.4) : 1
      p.holder.scale.setScalar(p.base * Math.max(0, easeOutBack(k)))
      p.inner.position.y = REST_Y + Math.sin(t * 2 + p.phase) * 0.02
    })
    arcs.forEach((a, i) => {
      const prog = intro ? clamp01((t - (0.7 + i * 0.25)) / 1.4) : 1
      a.g.setDrawRange(0, Math.floor(prog * ARC_SEG) * ARC_RAD * 6)
      a.head.visible = prog > 0 && prog < 1
      if (a.head.visible) a.head.position.copy(a.curve.getPoint(prog))
    })

    if (haloRing) {
      haloRing.rotation.z = t * 1.5
    }

    if (intro) {
      const pa = easeInOutCubic(clamp01((t - T_APPROACH0) / (T_APPROACH1 - T_APPROACH0)))
      const ps = clamp01(t / T_APPROACH1)
      spin.rotation.y = FINAL_Y - (1 - ps) * (1 - ps) * Math.PI * 1.7
      pivot.rotation.z = lerp(-0.35, 0, easeOutCubic(ps))
      pivot.rotation.x = lerp(0.12, FINAL_X, easeOutCubic(ps))
      floatGroup.position.y = Math.sin(t * 0.9) * 0.03 * (1 - pa)

      turkeyBorderMat.opacity = lerp(0.45, 0.95, pa)

      camPos.lerpVectors(camFar, camFinal, pa)
      camPos.x += Math.sin(Math.PI * pa) * 0.6
      const ts = t - T_IMPACT
      if (ts > 0 && ts < 0.3) {
        const d = 1 - ts / 0.3
        camPos.x += Math.sin(ts * 120) * 0.005 * d
        camPos.y += Math.cos(ts * 97) * 0.005 * d
      }
      camera.position.copy(camPos)
      look.lerpVectors(origin, lookFinal, pa)
      camera.lookAt(look)

      if (t >= T_DROP0) {
        istHolder.scale.setScalar(IST_SCALE)
        if (t < T_IMPACT) {
          const u = (t - T_DROP0) / (T_IMPACT - T_DROP0)
          istInner.position.y = REST_Y + (1 - u * u) * fallH
          istInner.rotation.y = u * Math.PI * 4
          shadow.scale.setScalar(0.4 + u * 0.8)
          ;(shadow.material as THREE.MeshBasicMaterial).opacity = u * 0.45
        } else {
          const tb = t - T_IMPACT
          const bounce = Math.abs(Math.sin(tb * 9)) * 0.22 * Math.exp(-tb * 4.5)
          istInner.position.y = REST_Y + bounce + Math.sin(tb * 2.4) * 0.012 * smoothstep(0.8, 1.4, tb)
          istInner.rotation.y = 0
          ;(shadow.material as THREE.MeshBasicMaterial).opacity = 0.45 * Math.exp(-tb * 1.2)
          shadow.scale.setScalar(1.2 + bounce)
        }
      }

      const ti = t - T_IMPACT
      const ringProg = (d: number) => clamp01((ti - d) / 0.9)
      const ra = ringProg(0)
      ringA.scale.setScalar(0.03 + ra * 0.32)
      ;(ringA.material as THREE.MeshBasicMaterial).opacity = ti > 0 ? (1 - ra) * 0.85 : 0
      const rb = ringProg(0.15)
      ringB.scale.setScalar(0.03 + rb * 0.45)
      ;(ringB.material as THREE.MeshBasicMaterial).opacity = ti > 0.15 ? (1 - rb) * 0.65 : 0

      if (ti > 0.35) {
        const pulse = ((ti - 0.35) % 1.8) / 1.8
        beaconRing.visible = true
        beaconRing.scale.setScalar(0.04 + pulse * 0.24)
        ;(beaconRing.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.5
      } else {
        beaconRing.visible = false
      }

      trArcs.forEach((a, idx) => {
        const p = clamp01((ti - 0.1 - idx * 0.08) / 0.75)
        a.g.setDrawRange(0, Math.floor(p * 32) * 5 * 6)
        a.m.opacity = p > 0 ? 0.55 : 0
      })

      burst.visible = ti > 0 && ti < 1.4
      if (burst.visible) {
        burstMat.opacity = 1 - clamp01(ti / 1.4)
        for (let i = 0; i < BN; i++) {
          const b = bursts[i]
          burstPos
            .copy(groundPos)
            .addScaledVector(b.td, b.sp * ti)
            .addScaledVector(istN, b.su * ti - 0.5 * 1.6 * ti * ti)
          burstPos.toArray(bp, i * 3)
        }
        bgeo.attributes.position.needsUpdate = true
      }
    } else {
      spin.rotation.y = -rad(ISTANBUL.lon) + 0.6 + t * 0.13
      pivot.rotation.z = -0.35
      pivot.rotation.x = 0.12
      floatGroup.position.y = Math.sin(t * 0.9) * 0.04
      floatGroup.rotation.y += (target.x - floatGroup.rotation.y) * 0.04
      floatGroup.rotation.x += (target.y - floatGroup.rotation.x) * 0.04
      camera.position.set(0, 0.15, idleZ)
      camera.lookAt(0, 0, 0)

      turkeyBorderMat.opacity = 0.85
      istHolder.scale.setScalar(IST_SCALE)
      istInner.position.y = REST_Y + Math.sin(t * 2) * 0.02
      ringA.visible = ringB.visible = shadow.visible = burst.visible = false

      const pulse = (t % 2.0) / 2.0
      beaconRing.visible = true
      beaconRing.scale.setScalar(0.04 + pulse * 0.24)
      ;(beaconRing.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.45

      trArcs.forEach((a) => {
        a.g.setDrawRange(0, a.total)
        a.m.opacity = 0.45
      })
    }
  }

  /* ---------- Boyut / döngü (sabit boyut, kesintisiz render) ---------- */
  let lastW = 0
  let lastH = 0
  const resize = () => {
    const w = el.clientWidth || 1
    const h = el.clientHeight || 1
    if (w === lastW && h === lastH) return
    lastW = w
    lastH = h

    renderer.setSize(w, h, false)
    composer.setPixelRatio(pr)
    composer.setSize(w, h)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    camera.aspect = w / h
    const portrait = w / h < 1
    camFinal.copy(turkeyPos).add(new THREE.Vector3(0, -0.02, portrait ? 1.95 : 1.22))
    lookFinal.copy(turkeyPos).add(new THREE.Vector3(0, portrait ? 0.26 : 0.16, 0))
    fallH = (portrait ? 1.1 : 0.78) / IST_SCALE
    idleZ = portrait ? 5.6 : 4.4
    camera.updateProjectionMatrix()
    if (reduce) {
      update(intro ? T_END : 0)
      composer.render()
    }
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(el)

  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect()
    target.x = ((e.clientX - r.left) / r.width - 0.5) * 0.35
    target.y = ((e.clientY - r.top) / r.height - 0.5) * 0.2
  }
  if (!intro) window.addEventListener('pointermove', onMove, { passive: true })

  let raf = 0
  let visible = true
  let finished = false
  let ready = false
  let speed = 1
  const clock = new THREE.Clock()
  const frame = () => {
    raf = requestAnimationFrame(frame)
    const t = clock.getElapsedTime() * speed
    if (!visible || document.hidden) return
    update(t)
    composer.render()
    if (!ready) {
      ready = true
      const left = onReady()
      if (intro) speed = T_END / clamp(left ?? INTRO_MAX, INTRO_MIN, INTRO_MAX)
      clock.start()
    }

    if (intro && !finished && t >= T_END) {
      finished = true
      done()
    }
  }
  if (!reduce) frame()
  else if (intro) done()

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  io.observe(el)

  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    window.removeEventListener('pointermove', onMove)
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      const mat = m.material
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
      else mat?.dispose()
    })
    textures.forEach((t) => t.dispose())
    bloom.dispose()
    composer.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}

/* ------------------------------------------------------------------ */
/*  Bileşen                                                            */
/* ------------------------------------------------------------------ */
export default function KesifGlobe({ className = '', style, intro = false, onDone, onReady }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const onDoneRef = useRef(onDone)
  const onReadyRef = useRef(onReady)

  useEffect(() => {
    onDoneRef.current = onDone
    onReadyRef.current = onReady
  }, [onDone, onReady])

  useEffect(() => {
    const el = mountRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let disposed = false
    let teardown: (() => void) | null = null

    buildWorldData()
      .then((world) => {
        if (disposed) return
        teardown = createScene(el, world, intro, reduce, () => onDoneRef.current?.(), () => onReadyRef.current?.())
      })
      .catch(() => {
        if (!disposed) onDoneRef.current?.()
      })

    return () => {
      disposed = true
      teardown?.()
    }
  }, [intro])

  return (
    <div
      ref={mountRef}
      className={className}
      style={{ width: '100%', height: '100%', minHeight: 280, ...style }}
      role="img"
      aria-label="Dönen dünya üzerinde İstanbul işaretçisi"
    />
  )
}