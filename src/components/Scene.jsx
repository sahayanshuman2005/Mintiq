import { Suspense, lazy } from 'react'
import ErrorBoundary from './ErrorBoundary.jsx'

// three.js is big, so it is code-split and only fetched when a page needs a 3D scene
const Scene3D = lazy(() => import('./Scene3D.jsx'))

export default function Scene({ variant = 'coin', label = 'LP', className = '' }) {
  return (
    <div className={`scene ${className}`}>
      <ErrorBoundary fallback={<div className="scene-fallback">◎</div>}>
        <Suspense fallback={<div className="scene-fallback pulse">◎</div>}>
          <Scene3D variant={variant} label={label} />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
