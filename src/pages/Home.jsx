import { Link } from 'react-router-dom'
import Scene from '../components/Scene.jsx'
import DefiChart from '../components/DefiChart.jsx'
import Reveal from '../components/Reveal.jsx'

function Callout({ side, style, children }) {
  return (
    <div className={`callout callout-${side}`} style={style}>
      {side === 'right' && <i className="dot" />}
      {side === 'right' && <i className="line" />}
      <span>{children}</span>
      {side === 'left' && <i className="line" />}
      {side === 'left' && <i className="dot" />}
    </div>
  )
}

const FEATURES = [
  { img: '/images/candles.svg', title: 'One approval', text: 'Mint account, metadata and your first supply are created in a single transaction. One signature, one fee.' },
  { img: '/images/pool.svg', title: 'On-chain metadata', text: 'Name, symbol and URI live inside the mint itself with the Token-2022 metadata-pointer extension.' },
  { img: '/images/vault.svg', title: 'You stay in control', text: 'Your wallet pays and holds every authority. Nothing is custodial, nothing is hidden.' },
]

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Solana token launchpad</p>
          <h1 className="hero-title">
            Mint your
            <br />
            <span className="grad">token.</span>
          </h1>
          <p className="hero-sub">Create Solana tokens with on-chain metadata and your whole supply minted to your wallet — in a single approval.</p>
          <div className="hero-cta">
            <Link className="btn btn-primary" to="/launch">
              Launch a token →
            </Link>
            <Link className="btn btn-outline" to="/how-it-works">
              How it works
            </Link>
          </div>
        </div>

        <div className="hero-3d">
          <Scene variant="coin" label="MQ" />
        </div>

        <Callout side="left" style={{ top: '70%', left: '36%' }}>
          Metadata stored
          <br />
          on-chain, forever
        </Callout>
        <Callout side="right" style={{ top: '30%', right: '6%' }}>
          Token-2022 standard,
          <br />
          built for DeFi
        </Callout>

        <figure className="photo-card photo-right">
          <img src="/images/pool.svg" alt="Liquidity pool illustration" />
          <figcaption>Minted straight to your wallet</figcaption>
        </figure>

        <Link to="/launch" className="photo-card photo-left">
          <img src="/images/candles.svg" alt="Candlestick chart" />
          <span>Free to try on devnet</span>
          <b>↗</b>
        </Link>

        <div className="hero-chart">
          <DefiChart />
          <div className="hero-pill">Create · Mint · Own</div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div>
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              TOKEN-2022 ✦ ON-CHAIN METADATA ✦ ONE APPROVAL ✦ WALLET STANDARD ✦ DEVNET ✦ OPEN SOURCE ✦{' '}
            </span>
          ))}
        </div>
      </div>

      <section className="section">
        <Reveal>
          <p className="eyebrow">Why Mintiq</p>
          <h2 className="h2">
            Simple on the outside.
            <br />
            Serious underneath.
          </h2>
        </Reveal>
        <div className="features">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 120} className="feature">
              <img src={f.img} alt="" />
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal className="stats">
          <div>
            <b>1</b>
            <span>transaction</span>
          </div>
          <div>
            <b>6</b>
            <span>instructions, handled for you</span>
          </div>
          <div>
            <b>100%</b>
            <span>yours — mint authority included</span>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="cta-band">
          <div>
            <h2 className="h2">Ready to put something on-chain?</h2>
            <p>Connect Phantom, Backpack or MetaMask (Solana) and launch in under a minute.</p>
          </div>
          <Link className="btn btn-light" to="/launch">
            Start with Mintiq →
          </Link>
        </Reveal>
      </section>
    </>
  )
}
