import { Link } from 'react-router-dom'
import Scene from '../components/Scene.jsx'
import Reveal from '../components/Reveal.jsx'

const STEPS = [
  { n: '01', title: 'Connect a wallet', text: 'Phantom, Backpack and MetaMask (Solana) are detected automatically through the Solana Wallet Standard. Your wallet pays the fees and signs everything.' },
  { n: '02', title: 'Design the token', text: 'Pick a name, symbol, image, supply and decimals. The preview updates as you type, and every field is validated before anything touches the chain.' },
  { n: '03', title: 'Approve once', text: 'We assemble one transaction. You review and sign it in your wallet — no hidden follow-up prompts.' },
  { n: '04', title: 'Own it', text: 'The full supply lands in your associated token account. Open it in Solana Explorer, copy the mint address, and share it.' },
]

const INSTRUCTIONS = [
  'Create mint account',
  'Initialize metadata pointer',
  'Initialize mint',
  'Write name · symbol · URI',
  'Create associated token account',
  'Mint supply to you',
]

export default function HowItWorks() {
  return (
    <main className="section how">
      <div className="how-scene">
        <Scene variant="orbit" />
      </div>

      <div className="how-body">
        <p className="eyebrow">The process</p>
        <h1 className="h1">From idea to mint in four steps</h1>

        <ol className="steps">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 80} className="step">
              <span className="step-n">{s.n}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal className="card under-hood">
          <h3>Under the hood</h3>
          <p className="muted">Token-2022 lets metadata live inside the mint account, so there&apos;s no separate metadata program to trust. These six instructions run in order inside one transaction:</p>
          <ol className="chips">
            {INSTRUCTIONS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </Reveal>

        <Link className="btn btn-primary" to="/launch">
          Try it on devnet →
        </Link>
      </div>
    </main>
  )
}
