import { useState } from 'react'
import Scene from '../components/Scene.jsx'
import Reveal from '../components/Reveal.jsx'

const WALLETS = ['Phantom', 'Backpack', 'MetaMask (Solana)', 'Nexus adapter']

const FAQ = [
  { q: 'Is this real money?', a: 'No. Everything runs on Solana devnet, a public test network. Devnet SOL and devnet tokens have no market value.' },
  { q: 'Who controls the token after I create it?', a: 'You do. Your wallet is the mint authority, metadata update authority and holder of the whole supply.' },
  { q: 'Why does the image field double as the metadata URI?', a: 'On-chain metadata stores a URI. If you only give an image link we store that; if you have a metadata JSON file, paste its link into the optional field and it takes priority.' },
  { q: 'My airdrop failed — what now?', a: 'The devnet faucet is rate-limited. Wait a bit or request SOL from faucet.solana.com, then try again.' },
  { q: 'Where is my launch history stored?', a: 'Only in this browser (localStorage). The tokens themselves live on-chain; the list is just a convenience.' },
]

export default function About() {
  const [open, setOpen] = useState(0)

  return (
    <main className="section">
      <div className="about-hero">
        <div>
          <p className="eyebrow">About</p>
          <h1 className="h1">A calmer way to launch a token</h1>
          <p className="lead">
            Mintiq is a small, open playground for creating Solana tokens with Token-2022. It exists to make the first mint feel
            friendly — and to show what a single well-built transaction can do.
          </p>
          <ul className="wallet-chips">
            {WALLETS.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
        <div className="about-scene">
          <Scene variant="gems" />
        </div>
      </div>

      <Reveal className="about-split">
        <img src="/images/candles.svg" alt="Candlestick chart" />
        <div>
          <h2 className="h2">Built to be understood</h2>
          <p>
            Every step is visible: the form validates as you type, the preview shows exactly what will be minted, and the progress
            tracker walks you through build, sign and confirm. When it&apos;s done you get explorer links, not mystery.
          </p>
          <p className="warn">Devnet only. Never paste a real seed phrase anywhere — this app never asks for one.</p>
        </div>
      </Reveal>

      <Reveal className="faq">
        <h2 className="h2">Questions</h2>
        {FAQ.map((f, i) => (
          <div key={f.q} className={`faq-item ${open === i ? 'open' : ''}`}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              {f.q}
              <span>{open === i ? '−' : '+'}</span>
            </button>
            <div className="faq-a">
              <p>{f.a}</p>
            </div>
          </div>
        ))}
      </Reveal>
    </main>
  )
}
