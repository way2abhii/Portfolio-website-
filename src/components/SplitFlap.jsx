import { useEffect, useRef } from 'react'

const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ&0123456789'

/**
 * Solari departure board. Every tile flips through the alphabet until it
 * lands on its letter, row by row, cycling through the client list.
 */
export default function SplitFlap({ words, rows = 6, cols = 13, interval = 3600 }) {
  const ref = useRef(null)

  useEffect(() => {
    const board = ref.current
    const tiles = [...board.querySelectorAll('.flap__tile')]
    const state = tiles.map(() => 0)
    let offset = 0
    let timers = []
    let visible = false

    const pad = (s) => {
      const t = s.slice(0, cols)
      const left = Math.floor((cols - t.length) / 2)
      return (' '.repeat(left) + t).padEnd(cols, ' ')
    }

    const flipTo = (idx, target, delay) => {
      const goal = Math.max(0, CHARS.indexOf(target))
      const step = () => {
        if (state[idx] === goal) return
        state[idx] = (state[idx] + 1) % CHARS.length
        const tile = tiles[idx]
        tile.firstChild.textContent = CHARS[state[idx]]
        tile.classList.remove('is-flip')
        void tile.offsetWidth
        tile.classList.add('is-flip')
        timers.push(setTimeout(step, 38))
      }
      timers.push(setTimeout(step, delay))
    }

    const show = () => {
      for (let r = 0; r < rows; r++) {
        const word = pad(words[(offset + r) % words.length])
        for (let c = 0; c < cols; c++) flipTo(r * cols + c, word[c], r * 140 + c * 28)
      }
      offset = (offset + rows) % words.length
    }

    const io = new IntersectionObserver(([e]) => {
      const was = visible
      visible = e.isIntersecting
      if (visible && !was) show()
    }, { threshold: 0.3 })
    io.observe(board)
    const loop = setInterval(() => visible && show(), interval)

    return () => {
      io.disconnect()
      clearInterval(loop)
      timers.forEach(clearTimeout)
    }
  }, [words, rows, cols, interval])

  return (
    <div className="flap" ref={ref} style={{ '--cols': cols }} aria-label={words.join(', ')}>
      {Array.from({ length: rows * cols }, (_, i) => (
        <span className="flap__tile" key={i} aria-hidden="true">
          <span> </span>
        </span>
      ))}
    </div>
  )
}
