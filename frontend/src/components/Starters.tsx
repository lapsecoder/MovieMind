import { useState } from 'react'

const films = [
  [157336, 'Interstellar', 2014], [354912, 'Coco', 2017],
  [27205, 'Inception', 2010], [346698, 'Barbie', 2023],
  [603, 'The Matrix', 1999], [872585, 'Oppenheimer', 2023],
  [244786, 'Whiplash', 2014], [597, 'Titanic', 1997],
  [150540, 'Inside Out', 2015], [577922, 'Tenet', 2020],
  [1124, 'The Prestige', 2006],
] as const

export function Starters({ onPick }: { onPick: (id: number) => void }) {
  const [visible, setVisible] = useState(() => films.slice(0, 6))
  function shuffle() {
    const next = films.filter(film => !visible.includes(film))
    next.push(visible[Math.floor(Math.random() * visible.length)])
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    setVisible(next)
  }
  return (
    <section aria-label="Starter movies">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Start with a favorite</h2>
        <button className="flex items-center gap-2 text-sm font-semibold text-accent hover:underline" onClick={shuffle}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 5-3h2m-3-3 3 3-3 3" />
          </svg>
          Shuffle
        </button>
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-6 md:gap-x-5 lg:grid-cols-6">
        {visible.map(([id, title, year]) => (
          <button key={id} aria-label={`${title} ${year}`} className="group min-w-0 text-left hover:text-accent" onClick={() => onPick(id)}>
            <img alt="" src={`/posters/${id}.jpg`} className="aspect-[2/3] w-full rounded-xl object-cover shadow-sm motion-safe:transition-transform motion-safe:group-hover:-translate-y-1" />
            <strong className="mt-3 block truncate text-sm tracking-tight sm:text-[17px]">{title}</strong>
            <span className="text-sm text-ink-muted">{year}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function Poster({ id }: { id: number }) {
  return films.some(([key]) => key === id)
    ? <img alt="" className="mb-5 w-36 rounded-xl shadow-sm" src={`/posters/${id}.jpg`} />
    : null
}
