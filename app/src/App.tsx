import { lazy, Suspense } from 'react'

/** Shown while a lazy screen chunk loads. */
function LoadingSpinner() {
  return <div className="min-h-dvh" aria-busy="true" />
}

const Koti = lazy(() => import('./screens/Koti').then((m) => ({ default: m.Koti })))

/** App root: one screen for now. */
export function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Koti />
    </Suspense>
  )
}
