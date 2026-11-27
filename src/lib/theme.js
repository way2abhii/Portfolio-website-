import { gsap } from './gsap'

// Sections declare data-theme="dark|light|ember"; the whole page morphs between palettes.
export const themes = {
  dark: {
    '--bg': '#08080A',
    '--fg': '#ECE8E1',
    '--muted': 'rgba(236, 232, 225, 0.56)',
    '--line': 'rgba(236, 232, 225, 0.14)',
    '--card': '#111114',
    '--shell': 'rgba(236, 232, 225, 0.05)',
  },
  light: {
    '--bg': '#ECE8E1',
    '--fg': '#0B0B0D',
    '--muted': 'rgba(11, 11, 13, 0.56)',
    '--line': 'rgba(11, 11, 13, 0.14)',
    '--card': '#E2DDD4',
    '--shell': 'rgba(11, 11, 13, 0.05)',
  },
  ember: {
    '--bg': '#FF5C28',
    '--fg': '#0B0B0D',
    '--muted': 'rgba(11, 11, 13, 0.62)',
    '--line': 'rgba(11, 11, 13, 0.2)',
    '--card': '#F04E1C',
    '--shell': 'rgba(11, 11, 13, 0.07)',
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
