import { useEffect, useState, useSyncExternalStore } from 'react'
import { LAMPORTS_PER_SOL } from '@solana/web3.js'

// useSyncExternalStore: subscribe to the browser's online/offline state
function subscribeOnline(cb) {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}
export function useOnlineStatus() {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true)
}

// useState + useEffect: live SOL balance for a public key
export function useSolBalance(connection, publicKey) {
  const [balance, setBalance] = useState(null)

  useEffect(() => {
    if (!publicKey) {
      setBalance(null)
      return
    }
    let cancelled = false
    connection
      .getBalance(publicKey)
      .then((l) => !cancelled && setBalance(l / LAMPORTS_PER_SOL))
      .catch(() => !cancelled && setBalance(null))

    const id = connection.onAccountChange(publicKey, (info) => {
      if (!cancelled) setBalance(info.lamports / LAMPORTS_PER_SOL)
    })
    return () => {
      cancelled = true
      connection.removeAccountChangeListener(id)
    }
  }, [connection, publicKey])

  return balance
}

// Lazy-initialised state that mirrors into localStorage
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage unavailable */
    }
  }, [key, value])
  return [value, setValue]
}

// Exact decimal string -> raw integer amount (no float rounding)
export function parseUnits(input, decimals) {
  const [whole, frac = ''] = String(input).trim().split('.')
  if (!/^\d+$/.test(whole || '0') || (frac && !/^\d+$/.test(frac))) throw new Error('Invalid number')
  if (frac.length > decimals) throw new Error(`Max ${decimals} decimal places`)
  return BigInt(whole || '0') * 10n ** BigInt(decimals) + BigInt((frac + '0'.repeat(decimals)).slice(0, decimals) || '0')
}

export const shorten = (s, n = 4) => (s ? `${s.slice(0, n)}…${s.slice(-n)}` : '')
