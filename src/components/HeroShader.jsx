import { useEffect, useRef } from 'react'
import { Color, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three'
import { gsap } from '../lib/gsap'

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

// A breathing spider-web: radial threads + sagging spiral rings over a city-night
// gradient, with light pulses running along the silk and a cursor that tugs the web.
const frag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uHover;
uniform float uIntro;
uniform float uScroll;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
varying vec2 vUv;

#define PI 3.14159265
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float web(vec2 p, float spokes, float t, out float pulse) {
  float r = length(p);
  float a = atan(p.y, p.x);
  float seg = 2.0 * PI / spokes;
  float sa = mod(a + seg * 0.5, seg) - seg * 0.5;          // angle to nearest spoke
  float id = floor((a + seg * 0.5) / seg);
  // radial threads
  float spoke = smoothstep(0.006 + r * 0.004, 0.0, abs(sin(sa) * r));
  // spiral rings that sag between spokes
  float sag = 1.0 - cos(sa / (seg * 0.5) * PI * 0.5) * 0.0;
  float rr = r * (1.0 + 0.09 * (1.0 - cos(sa / seg * 2.0 * PI))) + a * 0.012;
  float ring = smoothstep(0.012, 0.0, abs(fract(rr * 9.0 - t * 0.15) - 0.5) / 9.0 * 2.0 - 0.0) ;
  ring = smoothstep(0.0045, 0.0, abs(fract(rr * 9.0) - 0.5) / 9.0) * sag;
  ring *= smoothstep(0.05, 0.12, r);
  // pulses racing out along the spokes
  float lane = hash(vec2(id, 3.1));
  pulse = spoke * smoothstep(0.06, 0.0, abs(fract(r * 0.8 - t * (0.25 + lane * 0.35) + lane) - 0.5) - 0.44);
  return max(spoke, ring) * smoothstep(1.9, 0.2, r);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float t = uTime;

  // background: deep night with a slow crimson aurora rising from below
  float n = noise(p * 2.0 + vec2(0.0, t * 0.05));
  vec3 col = mix(uA, uB, smoothstep(-0.9, 0.9, p.y + n * 0.4));
  col += uC * 0.22 * smoothstep(0.9, -0.6, p.y) * noise(p * 3.0 - t * 0.08);

  // the cursor tugs the web towards it
  vec2 c = vec2(0.42 * uRes.x / uRes.y, 0.36);            // anchored top-right
  vec2 q = p - c;
  vec2 dm = p - m;
  q -= dm * exp(-dot(dm, dm) * 9.0) * 0.18 * uHover;
  q *= 1.0 + uScroll * 0.9;
  q += vec2(sin(t * 0.4), cos(t * 0.33)) * 0.006;         // breeze

  float pulse;
  float w = web(q, 14.0, t, pulse);
  // a second, fainter web in the opposite corner for depth
  float pulse2;
  float w2 = web((p - vec2(-0.55 * uRes.x / uRes.y, -0.55)) * 1.6, 11.0, t * 0.8, pulse2);

  vec3 silk = mix(vec3(0.85, 0.88, 1.0), uC, 0.25);
  col += silk * w * 0.2;
  col += silk * w2 * 0.12;
  col += uC * pulse * 1.4 + uC * pulse2 * 0.6;

  // dew drops glinting on the threads
  float dew = step(0.985, hash(floor(q * 60.0))) * w;
  col += vec3(1.0) * dew * (0.5 + 0.5 * sin(t * 2.0 + hash(floor(q * 60.0)) * 6.28)) * 0.5;

  // cursor glow
  col += uC * exp(-dot(dm, dm) * 14.0) * 0.18 * uHover;

  col *= smoothstep(1.6, 0.3, length(p * vec2(0.7, 1.0)));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.04;
  col *= uIntro;
  gl_FragColor = vec4(col, 1.0);
}
`

export default function HeroShader({ intro = false, progress, colors = ['#05060D', '#10142E', '#E8273B'], className = '' }) {
  const wrap = useRef(null)
  const uniforms = useRef(null)

  useEffect(() => {
    const el = wrap.current
    const renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * 0.85) // threads need crisper pixels
    el.appendChild(renderer.domElement)

    const u = {
      uTime: { value: 0 },
      uRes: { value: new Vector2() },
      uMouse: { value: new Vector2(0.5, 0.45) },
      uHover: { value: 0 },
      uIntro: { value: 0 },
      uScroll: { value: 0 },
      uA: { value: new Color(colors[0]) },
      uB: { value: new Color(colors[1]) },
      uC: { value: new Color(colors[2]) },
    }
    uniforms.current = u
    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    scene.add(new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u })))

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el
      renderer.setSize(w, h, false)
      renderer.getDrawingBufferSize(u.uRes.value)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    const target = { x: 0.5, y: 0.45, h: 0 }
    const move = (e) => {
      const r = el.getBoundingClientRect()
      target.x = (e.clientX - r.left) / r.width
      target.y = 1 - (e.clientY - r.top) / r.height
      target.h = 1
    }
    const out = () => (target.h = 0)
    window.addEventListener('pointermove', move)
    document.addEventListener('mouseleave', out)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)

    const tick = (time) => {
      if (!visible) return
      u.uTime.value = time
      u.uMouse.value.x += (target.x - u.uMouse.value.x) * 0.06
      u.uMouse.value.y += (target.y - u.uMouse.value.y) * 0.06
      u.uHover.value += (target.h - u.uHover.value) * 0.04
      if (progress?.current != null) u.uScroll.value = progress.current
      renderer.render(scene, camera)
    }
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('mouseleave', out)
      ro.disconnect()
      io.disconnect()
      renderer.dispose()
      renderer.forceContextLoss()
      el.innerHTML = ''
    }
  }, [progress])

  useEffect(() => {
    if (intro && uniforms.current) gsap.to(uniforms.current.uIntro, { value: 1, duration: 2.6, ease: 'power2.out' })
  }, [intro])

  return <div className={`hero-shader ${className}`} ref={wrap} />
}
