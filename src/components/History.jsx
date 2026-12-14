import { Link } from 'react-router-dom'
import { useLaunches, useToast } from '../context.jsx'
import { shorten } from '../hooks.js'

export const explorer = (path) => `https://explorer.solana.com/${path}?cluster=devnet`

export default function History() {
  const { launches, dispatch } = useLaunches()
  const { push } = useToast()

  if (!launches.length) {
    return (
      <div className="empty">
        <img src="/images/pool.svg" alt="" className="empty-img" />
        <h3>No tokens yet</h3>
        <p className="muted">Everything you launch on this device will show up here.</p>
        <Link className="btn btn-primary" to="/launch">
          Launch your first token →
        </Link>
      </div>
    )
  }

  return (
    <div className="history">
      {launches.map((l) => (
        <article key={l.mint} className="launch">
          <div className="launch-coin">{l.symbol.slice(0, 2)}</div>
          <div className="launch-main">
            <strong>{l.name}</strong> <span className="ticker">${l.symbol}</span>
            <p className="mono muted">{shorten(l.mint, 6)}</p>
          </div>
          <div className="launch-actions">
            <button
              className="btn btn-ghost"
              onClick={() => navigator.clipboard.writeText(l.mint).then(() => push('Mint address copied', 'success'))}
            >
              Copy
            </button>
            <a className="btn btn-ghost" href={explorer(`address/${l.mint}`)} target="_blank" rel="noreferrer">
              Explorer ↗
            </a>
            <button className="btn btn-ghost" onClick={() => dispatch({ type: 'remove', mint: l.mint })} aria-label="Remove">
              ✕
            </button>
          </div>
        </article>
      ))}
      <button className="link" onClick={() => dispatch({ type: 'clear' })}>
        Clear history
      </button>
    </div>
  )
}
