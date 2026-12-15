'use client'

import { useEffect, useRef } from 'react'

/**
 * Hero için WebGL gökyüzü + su sahnesi (bağımlılık yok, saf WebGL1).
 *
 *  • Gökyüzü: hero-sky gradyanının birebir aynısı + güneş + hacimli bulutlar + yıldızlar
 *  • Su: dalga normalleri, silüetin GERÇEK yansıması (SVG silüet dokuya çizilir),
 *        güneşin suda uzanan parıltı şeridi, gökyüzü/bulut yansıması
 *
 * Başarılı çalışırsa üst elemana `data-gl="on"` ekler → globals.css eski SVG/CSS
 * gökyüzü ve suyu (.gl-hide) gizler. WebGL yoksa, bağlam kaybolursa ya da kullanıcı
 * "hareketi azalt" seçtiyse hiçbir şey değişmez: eski sahne görünmeye devam eder.
 */

const WATER_H = 86 // px, IstanbulScene'deki su bölgesi yüksekliği
const SKYLINE_BASE = 84 // px, silüetin alttan boşluğu

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;       // canvas pikseli
uniform float uScale;    // canvas pikseli / css pikseli
uniform float uTime;
uniform float uHeight;   // hero yüksekliği (css px)
uniform vec2 uSun;       // css px, y alttan
uniform float uSunR;     // css px
uniform float uWaterH;
uniform float uBase;
uniform sampler2D uTex;  // silüet dokusu (ekranla aynı yerleşim)

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(7.1, 3.7);
    a *= 0.5;
  }
  return v;
}
float seg(float t, float a, float b) { return clamp((t - a) / (b - a), 0.0, 1.0); }

// hero-sky gradyanı: #102a58 0, #2c458f 26, #7f58a0 50, #de6f8a 68, #ff9b63 84, #ffc77a 100
vec3 skyGrad(float t) {
  vec3 c0 = vec3(0.0627, 0.1647, 0.3451);
  vec3 c1 = vec3(0.1725, 0.2706, 0.5608);
  vec3 c2 = vec3(0.4980, 0.3451, 0.6275);
  vec3 c3 = vec3(0.8706, 0.4353, 0.5412);
  vec3 c4 = vec3(1.0, 0.6078, 0.3882);
  vec3 c5 = vec3(1.0, 0.7804, 0.4784);
  vec3 c = mix(c0, c1, seg(t, 0.0, 0.26));
  c = mix(c, c2, seg(t, 0.26, 0.50));
  c = mix(c, c3, seg(t, 0.50, 0.68));
  c = mix(c, c4, seg(t, 0.68, 0.84));
  c = mix(c, c5, seg(t, 0.84, 1.0));
  return c;
}

vec3 sunAdd(vec2 p) {
  float d = length(p - uSun) / uSunR;
  float disc = smoothstep(0.34, 0.28, d);
  vec3 c = vec3(1.0, 0.96, 0.80) * disc;
  c += vec3(1.0, 0.74, 0.46) * exp(-d * 2.4) * 0.75;
  c += vec3(1.0, 0.50, 0.38) * exp(-d * 1.0) * 0.30;
  return c;
}

float stars(vec2 p) {
  vec2 g = p / 34.0;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id);
  if (h < 0.9) return 0.0;
  vec2 off = (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.6;
  float r = length(f - off);
  float tw = 0.55 + 0.45 * sin(uTime * (0.8 + h * 2.0) + h * 50.0);
  return smoothstep(0.08, 0.0, r) * tw * (h - 0.9) * 10.0;
}

vec4 cloudLayer(vec2 p) {
  float yn = p.y / uHeight;
  float band = smoothstep(0.16, 0.34, yn) * (1.0 - smoothstep(0.72, 0.97, yn));
  if (band <= 0.001) return vec4(0.0);
  vec2 q = vec2(p.x / 560.0, p.y / 200.0);
  q.x += uTime * 0.011;
  q += (noise(q * 2.0 + vec2(uTime * 0.02, 0.0)) - 0.5) * 0.18;
  float d = fbm(q * vec2(1.0, 1.7) + vec2(4.0, 2.0));
  float dens = smoothstep(0.50, 0.78, d) * band;
  if (dens <= 0.001) return vec4(0.0);
  vec2 L = normalize(uSun - p);
  vec2 q2 = q + L * vec2(1.0 / 560.0, 1.0 / 200.0) * 34.0;
  float d2 = fbm(q2 * vec2(1.0, 1.7) + vec2(4.0, 2.0));
  float lit = clamp(0.45 + (d - d2) * 7.0, 0.0, 1.0);
  float near = exp(-length(p - uSun) / (uSunR * 3.5));
  vec3 shade = mix(vec3(0.28, 0.22, 0.48), vec3(1.0, 0.60, 0.44), lit);
  shade += vec3(1.0, 0.78, 0.5) * near * lit * 0.55;
  shade = mix(shade, vec3(1.0, 0.52, 0.40), (1.0 - smoothstep(0.15, 0.6, yn)) * 0.35);
  return vec4(shade, dens * 0.88);
}

vec3 skyAt(vec2 p, float starAmt) {
  float t = clamp(1.0 - p.y / uHeight, 0.0, 1.0);
  vec3 c = skyGrad(t);
  vec4 cl = cloudLayer(p);
  float st = starAmt * stars(p) * smoothstep(0.5, 0.8, p.y / uHeight);
  c += vec3(1.0, 0.96, 0.84) * st * (1.0 - cl.a);
  c += sunAdd(p);
  return mix(c, cl.rgb, cl.a);
}

float waveH(vec2 q, float t) {
  return sin(q.x * 1.3 + q.y * 0.9 + t * 1.1) * 0.5
       + sin(q.x * 2.9 - q.y * 1.3 + t * 1.6) * 0.25
       + (noise(q * 1.7 + vec2(t * 0.35, -t * 0.22)) - 0.5) * 0.9;
}

vec3 waterAt(vec2 p) {
  float d = max(uWaterH - p.y, 0.0);
  float z = clamp(d / uWaterH, 0.0, 1.0);
  float persp = 0.45 + z;

  vec2 q = vec2(p.x * 0.05 / persp, sqrt(d + 0.4) * 2.4);
  float e = 0.02;
  float h0 = waveH(q, uTime);
  float sx = waveH(q + vec2(e, 0.0), uTime) - h0;
  float sy = waveH(q + vec2(0.0, e), uTime) - h0;
  vec2 off = (vec2(sx, sy) / e) * (1.0 + 4.0 * z);

  // Silüet yansıması (doku ekranla aynı yerleşimde, su yüzeyinde aynalanır)
  vec2 sk = vec2(p.x + off.x * 1.5, uBase + d * 1.35 + off.y * 2.0);
  vec4 tx = texture2D(uTex, sk * uScale / uRes);

  // Gökyüzü / güneş / bulut yansıması
  vec2 ps = vec2(p.x + off.x * 3.0, uWaterH + d * 3.9 + off.y * 5.0);
  vec3 refl = skyAt(ps, 0.5) * 0.9;
  refl = mix(refl, tx.rgb * 0.9, tx.a * (0.92 - z * 0.45));

  vec3 deep = mix(vec3(0.09, 0.21, 0.41), vec3(0.04, 0.14, 0.28), z);
  float R = mix(0.88, 0.5, z);
  vec3 col = mix(deep, refl, R);

  // Güneşin suda uzanan parıltı şeridi
  float sp = smoothstep(0.6, 0.92, noise(vec2(p.x * 0.6 / persp + uTime * 0.5, d * 1.6 - uTime * 0.4)));
  float path = exp(-pow((p.x - uSun.x) / (14.0 + z * 95.0), 2.0));
  col += vec3(1.0, 0.84, 0.58) * sp * path * (1.0 - z * 0.35);

  // Genel ince ışıltı
  float sp2 = smoothstep(0.82, 0.97, noise(vec2(p.x * 0.9 + uTime * 0.3, d * 2.2 + uTime * 0.5)));
  col += vec3(0.7, 0.8, 1.0) * sp2 * 0.12 * (1.0 - z * 0.5);

  col *= 1.0 - z * 0.12;
  return col;
}

void main() {
  vec2 p = gl_FragCoord.xy / uScale;
  vec3 c;
  if (p.y <= uWaterH) {
    c = waterAt(p);
  } else {
    c = skyAt(p, 1.0);
  }
  c += (hash(gl_FragCoord.xy + uTime) - 0.5) / 255.0; // bantlanmayı kır
  gl_FragColor = vec4(c, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('[IstanbulGL] shader derlenemedi:', gl.getShaderInfoLog(sh))
    gl.deleteShader(sh)
    return null
  }
  return sh
}

export function IstanbulGL() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('[IstanbulGL] program bağlanamadı:', gl.getProgramInfoLog(prog))
      return
    }
    gl.useProgram(prog)

    // Ekranı kaplayan tek büyük üçgen
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const u = (name: string) => gl.getUniformLocation(prog, name)
    const uRes = u('uRes')
    const uScale = u('uScale')
    const uTime = u('uTime')
    const uHeight = u('uHeight')
    const uSun = u('uSun')
    const uSunR = u('uSunR')
    const uWaterH = u('uWaterH')
    const uBase = u('uBase')
    const uTex = u('uTex')

    // Silüet dokusu (başta şeffaf 1x1; hazır olunca gerçek doku yüklenir)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    let cancelled = false
    let cssW = 0
    let cssH = 0
    let scale = 1
    let buildId = 0
    let raf = 0
    let resizeTimer = 0
    let lost = false

    const buildSkylineTexture = async () => {
      const id = ++buildId
      const svg = host.querySelector<SVGSVGElement>('svg[viewBox="0 0 1440 200"]')
      if (!svg) return
      const clone = svg.cloneNode(true) as SVGSVGElement
      clone.setAttribute('width', '1440')
      clone.setAttribute('height', '200')
      clone.removeAttribute('class')
      // Köprü ışıkları rengini CSS animasyonundan alıyor; statik görüntüde sabit renk ver
      clone.querySelectorAll('.scene-bridge-glow circle').forEach((c) => c.setAttribute('fill', '#ffe2a0'))
      let xml = new XMLSerializer().serializeToString(clone)
      // useId'den gelen özel karakterleri url(#...) referanslarında sorun çıkarmasın diye sadeleştir
      Array.from(clone.querySelectorAll('[id]'))
        .map((el) => el.id)
        .forEach((oldId, i) => {
          xml = xml.split(oldId).join('g' + i)
        })

      const img = new Image()
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
      try {
        await img.decode()
      } catch {
        return
      }
      if (cancelled || id !== buildId) return

      const c2 = document.createElement('canvas')
      c2.width = canvas.width
      c2.height = canvas.height
      const ctx = c2.getContext('2d')
      if (!ctx) return
      ctx.scale(scale, scale)

      // CSS'teki yerleşimle aynı: inset-x-0 bottom-[84px] h-[190px] md:h-[220px], xMidYMax slice
      const elemH = cssW < 768 ? 190 : 220
      const sc = Math.max(cssW / 1440, elemH / 200)
      const top = cssH - SKYLINE_BASE - elemH
      ctx.beginPath()
      ctx.rect(0, top, cssW, elemH)
      ctx.clip()
      ctx.drawImage(img, (cssW - 1440 * sc) / 2, top + elemH - 200 * sc, 1440 * sc, 200 * sc)

      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    }

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      cssW = w
      cssH = h
      // Yumuşak bir sahne için düşük çözünürlük yeter; piksel sayısını sınırla
      let s = w < 768 ? 0.5 : 0.65
      while (w * h * s * s > 900000 && s > 0.2) s *= 0.9
      canvas.width = Math.max(1, Math.round(w * s))
      canvas.height = Math.max(1, Math.round(h * s))
      scale = canvas.width / w
      gl.viewport(0, 0, canvas.width, canvas.height)
      void buildSkylineTexture()
    }

    const draw = (t: number) => {
      const mobile = cssW < 768
      const r = mobile ? 88 : 104
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uScale, scale)
      gl.uniform1f(uTime, t)
      gl.uniform1f(uHeight, cssH)
      gl.uniform2f(uSun, cssW * 0.62, (mobile ? 235 : 265) + r)
      gl.uniform1f(uSunR, r)
      gl.uniform1f(uWaterH, WATER_H)
      gl.uniform1f(uBase, SKYLINE_BASE)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(uTex, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    resize()
    if (!cssW || !cssH) return

    const t0 = performance.now()
    const timeAt = (now: number) => 30 + (now - t0) / 1000

    draw(timeAt(performance.now())) // ilk kare hazır olmadan eski sahneyi gizleme
    host.setAttribute('data-gl', 'on')

    let last = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (lost || host.getAttribute('data-paused') === 'true') return
      if (now - last < 33) return // ~30 fps: pil dostu, su/bulut için yeterli
      last = now
      draw(timeAt(now))
    }
    raf = requestAnimationFrame(frame)

    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (!cancelled) resize()
      }, 150)
    })
    ro.observe(host)

    const onLost = (e: Event) => {
      e.preventDefault()
      lost = true
      host.removeAttribute('data-gl') // eski SVG sahne geri gelir
    }
    canvas.addEventListener('webglcontextlost', onLost)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      host.removeAttribute('data-gl')
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="gl-canvas absolute inset-0 h-full w-full" />
}
