import { useEffect, useRef } from 'react'
import { Color, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three'
import { gsap } from '../lib/gsap'

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

// Night over the city: a halftone blood moon, two rows of skyscrapers with
// flickering windows, and a breathing spider-web in front, its silk carrying
// red and blue pulses, tugged by the cursor and silhouetted against the moon.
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
uniform vec3 uD;
varying vec2 vUv;

#define PI 3.14159265
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float web(vec2 p, float spokes, float t, out float pulse, out float lane) {
  float r = length(p);
  float a = atan(p.y, p.x);
  float seg = 2.0 * PI / spokes;
  float sa = mod(a + seg * 0.5, seg) - seg * 0.5;          // angle to nearest spoke
  float id = floor((a + seg * 0.5) / seg);
  // radial threads
  float spoke = smoothstep(0.006 + r * 0.004, 0.0, abs(sin(sa) * r));
  // spiral rings that sag between spokes
  float rr = r * (1.0 + 0.09 * (1.0 - cos(sa / seg * 2.0 * PI))) + a * 0.012;
  float ring = smoothstep(0.0045, 0.0, abs(fract(rr * 9.0) - 0.5) / 9.0);
  ring *= smoothstep(0.05, 0.12, r);
  // pulses racing out along the spokes
  lane = hash(vec2(id, 3.1));
  pulse = spoke * smoothstep(0.06, 0.0, abs(fract(r * 0.8 - t * (0.25 + lane * 0.35) + lane) - 0.5) - 0.44);
  return max(spoke, ring) * smoothstep(1.9, 0.2, r);
}

// one row of city blocks: returns building coverage, writes the lit-window mask
float city(vec2 p, float cols, float base, float amp, float seed, float t, out float win) {
  float x = p.x * cols;
  float id = floor(x);
  float fx = fract(x);
  float tower = step(0.8, hash(vec2(id, seed + 4.0)));
  float h = base + hash(vec2(id, seed)) * amp + tower * amp * 0.6;
  float body = step(p.y, h) * step(0.05, fx) * step(fx, 0.95);
  float crown = tower * step(p.y, h + amp * 0.12) * step(0.3, fx) * step(fx, 0.7);
  float spire = tower * step(p.y, h + amp * 0.4) * step(abs(fx - 0.5), 0.025);
  vec2 g = vec2(fx * 5.0, (p.y - base) * cols * 5.0);
  vec2 gi = floor(g);
  vec2 gf = fract(g);
  float on = step(0.66, hash(gi + vec2(id * 7.13, seed)));
  on *= 0.6 + 0.4 * step(0.5, fract(hash(gi + id) * 9.0 + t * 0.03));
  float shape = step(0.28, gf.x) * step(gf.x, 0.72) * step(0.3, gf.y) * step(gf.y, 0.72);
  win = body * on * shape * step(p.y, h - 0.012) * step(0.12, fx) * step(fx, 0.88);
  return max(body, max(crown, spire));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float asp = uRes.x / uRes.y;
  vec2 m = (uMouse - 0.5) * vec2(asp, 1.0);
  float t = uTime;

  // night sky, suit-blue at the horizon, with a crimson haze breathing over the city
  float n = noise(p * 2.0 + vec2(0.0, t * 0.05));
  vec3 col = mix(uB, uA, smoothstep(-0.5, 0.5, p.y + n * 0.3));
  col += uC * 0.16 * smoothstep(0.1, -0.45, p.y) * (0.6 + 0.4 * noise(p * 3.0 - t * 0.08));

  // the blood moon, printed in comic-book halftone, hanging behind the web
  vec2 c = vec2(0.42 * asp, 0.36);                        // web hub, top-right
  vec2 mc = c + vec2(-0.07, -0.08);
  float mR = 0.165;
  float md = length(p - mc);
  float moon = smoothstep(mR + 0.003, mR - 0.003, md);
  vec2 hp = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (p - mc) * 85.0;
  float lit = clamp(1.0 - length(p - mc - vec2(-0.05, 0.05)) / (mR * 1.7), 0.0, 1.0);
  float dots = smoothstep(0.08, 0.0, length(fract(hp) - 0.5) - 0.46 * lit);
  vec3 moonCol = mix(uC * 0.36, uC * 1.05 + vec3(0.1, 0.03, 0.03), dots);
  col += uC * 0.2 * exp(-max(md - mR, 0.0) * 9.0) * (1.0 - moon);
  col = mix(col, moonCol, moon);

  // the city: far blocks drift a little with the cursor, near blocks sit in front
  float wf, wn;
  float far = city(p + vec2(m.x * 0.015 + 3.0, 0.0), 9.0, -0.35, 0.14, 1.0, t, wf);
  float near = city(p + vec2(m.x * 0.04 + 7.0, 0.0), 5.0, -0.47, 0.17, 5.0, t, wn);
  col = mix(col, mix(uB, uA, 0.4) + vec3(0.01, 0.012, 0.03), far);
  col += vec3(1.0, 0.78, 0.48) * wf * 0.2;
  col = mix(col, uA * 0.55, near);
  col += vec3(1.0, 0.8, 0.5) * wn * 0.38;
  col += uC * 0.05 * smoothstep(-0.32, -0.5, p.y);

  // the cursor tugs the web towards it
  vec2 q = p - c;
  vec2 dm = p - m;
  q -= dm * exp(-dot(dm, dm) * 9.0) * 0.18 * uHover;
  q *= 1.0 + uScroll * 0.9;
  q += vec2(sin(t * 0.4), cos(t * 0.33)) * 0.006;         // breeze

  float pulse, lane;
  float w = web(q, 14.0, t, pulse, lane);
  // a second, fainter web strung between the rooftops, bottom-left
  float pulse2, lane2;
  float w2 = web((p - vec2(-0.55 * asp, -0.55)) * 1.6, 11.0, t * 0.8, pulse2, lane2);

  vec3 silk = vec3(0.86, 0.88, 1.0);
  col += silk * w * 0.22 * (1.0 - moon);
  col = mix(col, vec3(0.03, 0.02, 0.04), w * moon * 0.85); // silk silhouetted on the moon
  col += silk * w2 * 0.12;
  col += mix(uC, uD, step(0.62, lane)) * pulse * 1.4 * (1.0 - moon * 0.6);
  col += mix(uC, uD, step(0.5, lane2)) * pulse2 * 0.6;

  // dew drops glinting on the threads
  float dh = hash(floor(q * 60.0));
  col += vec3(1.0) * step(0.985, dh) * w * (0.5 + 0.5 * sin(t * 2.0 + dh * 6.28)) * 0.5;

  // cursor glow
  col += uC * exp(-dot(dm, dm) * 14.0) * 0.18 * uHover;

  col *= smoothstep(1.6, 0.3, length(p * vec2(0.7, 1.0)));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.04;
  col *= uIntro;
  gl_FragColor = vec4(col, 1.0);
}
`

export default function HeroShader({ intro = false, progress, colors = ['#04050C', '#0A1440', '#E62429', '#2B5BFF'], className = '' }) {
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
      uD: { value: new Color(colors[3] || colors[2]) },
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
