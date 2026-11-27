import { useRef } from 'react'
import { useReveals } from '../lib/useReveals'
import { useTitle } from '../lib/useTitle'
import Hero from '../sections/Hero'
import Manifesto from '../sections/Manifesto'
import Capabilities from '../sections/Capabilities'
import WorkReel from '../sections/WorkReel'
import Process from '../sections/Process'
import Impact from '../sections/Impact'
import Clients from '../sections/Clients'
import ChapterRail from '../components/ChapterRail'
import Footer from '../components/Footer'

const chapters = [
  { label: 'Case File', sel: '.mf' },
  { label: 'Spider Powers', sel: '.caps' },
  { label: 'Mission Files', sel: '.reel' },
  { label: 'Clippings', sel: '.proc' },
  { label: 'Stats', sel: '.impact' },
  { label: 'Achievements', sel: '.clients' },
  { label: 'Signal', sel: '.ftr' },
]

export default function Home() {
  const root = useRef(null)
  useTitle(null)
  useReveals(root, 'dark')
  return (
    <div className="page page--home" ref={root}>
      <Hero />
      <Manifesto />
      <Capabilities />
      <WorkReel />
      <Process />
      <Impact />
      <Clients />
      <Footer />
      <ChapterRail chapters={chapters} />
    </div>
  )
}
