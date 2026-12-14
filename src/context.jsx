import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { createPortal } from 'react-dom'

/* ───────── Toasts: Context + Portal ───────── */
const ToastCtx = createContext(null)
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, kind = 'info', href) => {
    const id = crypto.randomUUID()
    setToasts((t) => [...t, { id, message, kind, href }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000)
  }, [])

  const api = useMemo(() => ({ push }), [push])

  return (
    <ToastCtx.Provider value={api}>
      {children}
      {createPortal(
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast-${t.kind}`}>
              <span>{t.message}</span>
              {t.href && (
                <a href={t.href} target="_blank" rel="noreferrer">
                  View ↗
                </a>
              )}
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastCtx.Provider>
  )
}

/* ───────── Launch history: Context + useReducer + persistence ───────── */
const LaunchCtx = createContext(null)
export const useLaunches = () => useContext(LaunchCtx)

function launchReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [action.launch, ...state]
    case 'remove':
      return state.filter((l) => l.mint !== action.mint)
    case 'clear':
      return []
    default:
      return state
  }
}

export function LaunchProvider({ children }) {
  const [launches, dispatch] = useReducer(launchReducer, [], () => {
    try {
      return JSON.parse(localStorage.getItem('launchpad:launches') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('launchpad:launches', JSON.stringify(launches))
    } catch {
      /* ignore */
    }
  }, [launches])

  const value = useMemo(() => ({ launches, dispatch }), [launches])
  return <LaunchCtx.Provider value={value}>{children}</LaunchCtx.Provider>
}
