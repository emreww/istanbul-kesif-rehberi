'use client'

import { useEffect, useRef } from 'react'
import { ScenePauser } from '@/components/home/ScenePauser'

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

uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(3.1, 5.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * 2.2;

  float t = uTime * 0.065;

  // İki katmanlı domain warping -> Ebru boya damarları
  vec2 q = vec2(fbm(p + vec2(t, t * 0.6)), fbm(p + vec2(5.2 - t * 0.5, 1.3)));
  vec2 r = vec2(
    fbm(p + 2.6 * q + vec2(1.7, 9.2) + 0.14 * t),
    fbm(p + 2.6 * q + vec2(8.3, 2.8) - 0.11 * t)
  );
  float f = fbm(p + 2.4 * r);

  // İstanbul renk tokenları: #0a2447, #14a89f, #ff6b4a, #ffd86b
  vec3 ink = vec3(0.039, 0.141, 0.278);       // #0a2447
  vec3 turq = vec3(0.078, 0.659, 0.624);      // #14a89f
  vec3 coral = vec3(1.0, 0.420, 0.290);       // #ff6b4a
  vec3 gold = vec3(1.0, 0.847, 0.420);        // #ffd86b

  vec3 col = mix(ink, turq * 0.55, smoothstep(0.28, 0.62, f));
  col = mix(col, coral * 0.62, smoothstep(0.45, 0.82, q.x) * 0.65);

  // İnce altın varak ebru damarları
  float vein = smoothstep(0.025, 0.0, abs(f - 0.54));
  col += gold * vein * 0.35;

  // Kenarlarda yumuşak vinyet
  float vig = smoothstep(1.35, 0.25, length(p * 0.55));
  col = mix(ink, col, vig * 0.72);

  gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

/**
 * Mekan Detay sayfasına özel: WebGL1 Osmanlı Ebru Sanatı akışkan arka planı.
 * WebGL yoksa, context kaybolursa veya prefers-reduced-motion açıksa gizlenir;
 * alttaki statik Boğaz Gecesi gradyanı kesintisiz görünür.
 */
export function MekanEbruGL() {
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
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uTime = gl.getUniformLocation(prog, 'uTime')

    let cancelled = false
    let raf = 0
    let resizeTimer = 0
    let lost = false
    let lastDraw = 0

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      let s = w < 768 ? 0.5 : 0.65
      while (w * h * s * s > 700000 && s > 0.2) s *= 0.9
      canvas.width = Math.max(1, Math.round(w * s))
      canvas.height = Math.max(1, Math.round(h * s))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const draw = (t: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, t)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    resize()
    if (!canvas.width || !canvas.height) return

    const t0 = performance.now()
    draw(12)
    canvas.style.opacity = '0.42'

    const frame = (now: number) => {
      if (cancelled) return
      raf = requestAnimationFrame(frame)
      if (lost || host.getAttribute('data-paused') === 'true' || document.hidden) return
      if (now - lastDraw < 33) return // ~30 fps
      lastDraw = now
      draw(12 + (now - t0) / 1000)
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
      canvas.style.opacity = '0'
    }
    canvas.addEventListener('webglcontextlost', onLost)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="mekan-ebru-wrap pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <ScenePauser />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 45% at 18% 6%, rgba(255, 107, 74, 0.12), transparent 65%), radial-gradient(50% 45% at 85% 18%, rgba(20, 168, 159, 0.1), transparent 65%)',
        }}
      />
      <canvas
        ref={canvasRef}
        className="mekan-ebru-canvas absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a2447]/35 to-[#0a2447]/90" />
    </div>
  )
}
