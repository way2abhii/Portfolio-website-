import { gsap } from './gsap'

// Sections declare data-theme="dark|light|ember"; the whole page morphs between palettes.
//   dark  — the city at night (navy-black)
//   light — comic-book newsprint
//   ember — full Spidey red
export const themes = {
  dark: {
    '--bg': '#07080F',
    '--fg': '#ECE8E1',
    '--muted': 'rgba(236, 232, 225, 0.58)',
    '--line': 'rgba(236, 232, 225, 0.14)',
    '--card': '#0F1220',
    '--shell': 'rgba(236, 232, 225, 0.05)',
  },
  light: {
    '--bg': '#ECE8E1',
    '--fg': '#0A0B12',
    '--muted': 'rgba(10, 11, 18, 0.6)',
    '--line': 'rgba(10, 11, 18, 0.14)',
    '--card': '#E2DDD4',
    '--shell': 'rgba(10, 11, 18, 0.05)',
  },
  ember: {
    '--bg': '#E62429',
    '--fg': '#0A0B12',
    '--muted': 'rgba(10, 11, 18, 0.66)',
    '--line': 'rgba(10, 11, 18, 0.22)',
    '--card': '#C91D22',
    '--shell': 'rgba(10, 11, 18, 0.07)',
  },
}

let current = null

export function setTheme(name, immediate = false) {
  if (!themes[name] || name === current) return
  current = name
  const root = document.documentElement
  root.dataset.theme = name
  gsap.to(root, { ...themes[name], duration: immediate ? 0 : 0.8, ease: 'silk', overwrite: 'auto' })
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', themes[name]['--bg'])
}

export const currentTheme = () => current
