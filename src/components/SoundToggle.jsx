import { useEffect, useState } from 'react'
import { sound } from '../lib/sound'

/** Equaliser-bar toggle: bars dance while sound is on, rest flat when muted. */
export default function SoundToggle({ className = '', label = true }) {
  const [on, setOn] = useState(sound.on)
  useEffect(() => sound.subscribe(setOn), [])
  return (
    <button className={`snd ${on ? 'is-on' : ''} ${className}`} onClick={() => sound.toggle()} aria-pressed={on} aria-label={on ? 'Mute sound' : 'Enable sound'}>
      <span className="snd__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      {label && <span className="snd__label">{on ? 'Sound on' : 'Sound off'}</span>}
    </button>
  )
}
