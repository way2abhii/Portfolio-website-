import { useEffect, useState } from 'react'
import { AppContext } from './lib/app'
import { initLenis, scrollTo } from './lib/lenis'
import { initSound } from './lib/sound'
import { TransitionProvider } from './components/Transition'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Header from './components/Header'
import Home from './pages/Home'

function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="liquid" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.018" numOctaves="2" seed="7" />
        <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [loaderGone, setLoaderGone] = useState(false)

  useEffect(() => {
    initLenis()
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    // in-page anchors glide with Lenis instead of jumping
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const href = a.getAttribute('href')
      e.preventDefault()
      const el = href.length > 1 && document.querySelector(href)
      if (el) scrollTo(el, { duration: 2 })
    }
    document.addEventListener('click', onClick)
    const stopSound = initSound({ ambient: 'drone' })
    return () => {
      document.removeEventListener('click', onClick)
      if (typeof stopSound === 'function') stopSound()
    }
  }, [])

  return (
    <AppContext.Provider value={{ ready }}>
      <TransitionProvider>
        <a href="#main" className="skip">Skip to content</a>
        <SvgDefs />
        <Cursor />
        <Header />
        <main id="main">
          <Home />
        </main>
        <div className="grain" aria-hidden="true" />
        {!loaderGone && <Preloader onReady={() => setReady(true)} onFinish={() => setLoaderGone(true)} />}
      </TransitionProvider>
    </AppContext.Provider>
  )
}
