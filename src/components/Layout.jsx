import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LAMPORTS_PER_SOL } from '@solana/web3.js'
import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import { WalletDisconnectButton, WalletMultiButton } from '@solana/wallet-adapter-react-ui'

import DefiChart from './DefiChart.jsx'
import { useToast } from '../context.jsx'
import { useOnlineStatus, useSolBalance } from '../hooks.js'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/launch', label: 'Launch' },
  { to: '/tokens', label: 'My Tokens' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/about', label: 'About' },
]

export function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9945ff" />
          <stop offset="1" stopColor="#14f195" />
        </linearGradient>
      </defs>
      <path d="M16 2 29 9.5v13L16 30 3 22.5v-13Z" fill="none" stroke="url(#logo-g)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M9.5 21V11l6.5 6 6.5-6v10" fill="none" stroke="url(#logo-g)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Rising sparks: pure CSS animation, positions generated once
function Sparks() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        left: (i * 47) % 100,
        size: 2 + ((i * 3) % 4),
        delay: -((i * 1.7) % 18),
        dur: 14 + ((i * 5) % 12),
        hue: i % 3 === 0 ? '#9945ff' : '#14f195',
      })),
    []
  )
  return (
    <>
      {sparks.map((s, i) => (
        <i
          key={i}
          className="spark"
          style={{ left: `${s.left}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s`, background: s.hue, boxShadow: `0 0 10px ${s.hue}` }}
        />
      ))}
    </>
  )
}

function Navbar() {
  const { connection } = useConnection()
  const { publicKey } = useWallet()
  const { push } = useToast()
  const online = useOnlineStatus()
  const balance = useSolBalance(connection, publicKey)
  const location = useLocation()

  const [open, setOpen] = useState(false)
  const navRef = useRef(null)
  const [pill, setPill] = useState({ left: 0, width: 0, show: false })

  // measure the active link before paint so the sliding pill never flickers
  useLayoutEffect(() => {
    const el = navRef.current?.querySelector('a.active')
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth, show: true })
    else setPill((p) => ({ ...p, show: false }))
  }, [location.pathname])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  async function airdrop() {
    try {
      push('Requesting 1 devnet SOL…', 'info')
      const sig = await connection.requestAirdrop(publicKey, LAMPORTS_PER_SOL)
      const latest = await connection.getLatestBlockhash()
      await connection.confirmTransaction({ signature: sig, ...latest }, 'confirmed')
      push('Airdrop received ✨', 'success', `https://explorer.solana.com/tx/${sig}?cluster=devnet`)
    } catch {
      push('Airdrop failed (devnet faucet is rate-limited). Try faucet.solana.com', 'error')
    }
  }

  return (
    <header className="nav">
      <Link to="/" className="brand">
        <Logo />
        <strong>MINTIQ</strong>
        <span className={`pill ${online ? 'pill-ok' : 'pill-bad'}`}>{online ? 'Devnet' : 'Offline'}</span>
      </Link>

      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span /> <span /> <span />
      </button>

      <nav ref={navRef} className={`nav-links ${open ? 'open' : ''}`}>
        <span className="nav-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width, opacity: pill.show ? 1 : 0 }} />
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end}>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className={`nav-wallet ${open ? 'open' : ''}`}>
        {publicKey && (
          <Fragment>
            <span className="balance">{balance === null ? '…' : `${balance.toFixed(3)} SOL`}</span>
            {<button className="btn btn-ghost" onClick={airdrop}>
              + Airdrop
            </button> }
          </Fragment>
        )}
        <WalletMultiButton />
        <WalletDisconnectButton />
      </div>
    </header>
  )
}

export default function Layout() {
  const location = useLocation()

  // scroll to top on navigation
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // publish scroll position as a CSS variable for the chart parallax
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => document.documentElement.style.setProperty('--sy', String(window.scrollY)))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="site">
      <div className="bg" aria-hidden="true">
        <i className="orb orb-1" />
        <i className="orb orb-2" />
        <i className="orb orb-3" />
        <div className="bg-grid" />
        <Sparks />
      </div>

      <Navbar />

      {/* key forces a remount so each route plays the enter animation */}
      <div key={location.pathname} className="page">
        <Outlet />
      </div>

      <footer className="footer">
        <DefiChart className="footer-chart" seed={5} />
        <div className="footer-body">
          <div>
            <strong className="footer-brand">
              <Logo size={24} /> MINTIQ
            </strong>
            <p>Mint Solana tokens with on-chain metadata. Devnet only — tokens here have no real value.</p>
            <p>Built with ❤️ by Ansh</p>
          </div>
          {/* <nav>
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </nav> */}
        </div>
      </footer>
    </div>
  )
}
