import { Starters } from './components/Starters'
import { FALLBACK_TMDB_NOTICE } from './hooks/useAbout'
import { useCallback, useRef, useEffect, useState, type ReactNode } from 'react'

import { AboutPanel, StatusPill } from './components/AboutPanel'
import { MovieDetails } from './components/MovieDetails'
import { Recommendations } from './components/Recommendations'
import { SearchPanel } from './components/SearchPanel'
import {
  DEFAULT_K,
  SEARCH_DEBOUNCE_MS,
  type KOption,
} from './config'
import { useAbout, useReadiness } from './hooks/useAbout'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import { useMovieDetails } from './hooks/useMovieDetails'
import { useMovieSearch } from './hooks/useMovieSearch'
import { useRecommendations } from './hooks/useRecommendations'
import type { RecommendationItem, SearchHit } from './api/types'

/**
 * The whole application.
 *
 * One piece of selection state, `selectedMovieId`, is the spine of the app:
 * search sets it, details reads it, and recommendations are keyed on it. Keeping
 * a single id rather than a whole film object is deliberate - the hooks fetch
 * the film themselves, so the id cannot go stale relative to what the API
 * returns, and there is exactly one source of truth for "what am I looking at".
 *
 * Recommendations load **automatically** on selection rather than behind a
 * button. The request is a single indexed lookup measured at ~1.02 ms, so making
 * the user click to see it only adds a step and a state that has to be explained.
 */
export function App(): ReactNode {
  const [query, setQuery] = useState('')
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null)
  const [k, setK] = useState<KOption>(DEFAULT_K)

  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS)
  const { state: searchState } = useMovieSearch(debouncedQuery)
  const detailsState = useMovieDetails(selectedMovieId)
  const recommendationState = useRecommendations(selectedMovieId, k)
  const about = useAbout()
  const readiness = useReadiness()

  // Keep the details' film title available for the document title, so a selected
  // film is identifiable from the browser tab and in history entries.
  const selectedTitle =
    detailsState.status === 'ready' ? detailsState.data.title : null

  useEffect(() => {
    document.title = selectedTitle
      ? `${selectedTitle} · MovieMind`
      : 'MovieMind'
  }, [selectedTitle])

  const onSelectFromSearch = useCallback((hit: SearchHit) => {
    setSelectedMovieId(hit.movie_id)
  }, [])

  /*
   * Choosing a recommendation makes it the new query film.
   *
   * This is the natural reading of clicking a result, and it turns the app into
   * a walk through the catalogue. It is a genuine state change - a new request
   * replaces the old list - so the selection is explicit rather than inferred.
   */
  const onSelectRecommendation = useCallback((movie: RecommendationItem) => {
    setSelectedMovieId(movie.movie_id)
  }, [])

  const onReset = useCallback(() => {
    setSelectedMovieId(null)
  }, [])

  const readinessLabel: Record<typeof readiness, { label: string; tone: 'ready' | 'loading' | 'error' }> = {
    checking: { label: 'Checking catalogue', tone: 'loading' },
    ready: { label: 'Catalogue ready', tone: 'ready' },
    not_ready: { label: 'Catalogue not loaded', tone: 'error' },
    unreachable: { label: 'API unreachable', tone: 'error' },
  }
  const status = readinessLabel[readiness]

  const dialog = useRef<HTMLDialogElement>(null)
  const browsing = selectedMovieId !== null
  const reset = () => {
    onReset()
    setQuery('')
    document.getElementById('movie-search')?.focus()
  }

  return (
    <div className={browsing ? 'movie-app browsing' : 'movie-app landing'}>
      <a href="#main" className="sr-only sr-only-focusable absolute z-50 bg-white">
        Skip to main content
      </a>
      <header className="flex items-center justify-between border-b border-line px-[6%] py-5">
        <h1>
          <button className="flex items-center gap-2 text-xl font-extrabold tracking-tighter sm:text-[25px]" onClick={reset}>
            <svg width="34" height="34" viewBox="0 0 36 36" fill="#f45c19" aria-hidden="true">
              <path d="M3 14h30v14q0 5-5 5H8q-5 0-5-5Z"/>
              <path d="M2 12 1 8q-.4-2 2-2.5L28 1q2-.4 2.5 2l.7 3.6Z"/>
              <path fill="white" d="M14 18v11l10-5.5ZM6 5l4-1 5 6-4 1zm12-2 4-1 5 6-4 1z"/>
            </svg>
            MovieMind
          </button>
        </h1>
        <button className="flex items-center gap-2 text-sm font-medium hover:text-accent" onClick={() => dialog.current?.showModal()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v2"/>
          </svg>
          How it works
        </button>
      </header>
      <main id="main" className="mx-auto w-[88%] max-w-[1100px] flex-1">
        <section aria-label="Search" className="movie-search">
          {!browsing && (
            <>
              <h2>Find your next <span>favorite.</span></h2>
              <p>Search for a movie you love to discover similar films.</p>
            </>
          )}
          <SearchPanel query={query} onQueryChange={setQuery} state={searchState}
            selectedId={selectedMovieId} onSelect={onSelectFromSearch} onReset={onReset} />
        </section>
        {!browsing && <Starters onPick={setSelectedMovieId} />}
        <div className="workspace">
          <div>
            {browsing && <button className="mb-5 text-sm font-bold text-accent" onClick={reset}>Back to search</button>}
            <MovieDetails state={detailsState} />
          </div>
          <Recommendations state={recommendationState} k={k} onKChange={setK}
            onSelectRecommendation={onSelectRecommendation} hasQuery={browsing} />
        </div>
      </main>
      <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line px-[6%] py-6 text-[13px] text-ink-muted">
        <StatusPill label={status.label} tone={status.tone} />
        <p data-testid="tmdb-notice">{about.meta?.attribution.notice ?? FALLBACK_TMDB_NOTICE}</p>
      </footer>
      <dialog ref={dialog} aria-label="How it works" className="m-auto w-[min(94vw,480px)] rounded-xl bg-white text-ink backdrop:bg-black/30">
        <button aria-label="Close" className="absolute top-2 right-4 text-xl" onClick={() => dialog.current?.close()}>×</button>
        <AboutPanel about={about} />
      </dialog>
    </div>
  )
}
