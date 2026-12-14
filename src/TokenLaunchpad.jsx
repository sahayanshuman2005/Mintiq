import {
  forwardRef,
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Keypair, SystemProgram, Transaction } from '@solana/web3.js'
import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import {
  TOKEN_2022_PROGRAM_ID,
  ExtensionType,
  TYPE_SIZE,
  LENGTH_SIZE,
  getMintLen,
  createInitializeMetadataPointerInstruction,
  createInitializeMintInstruction,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  getAssociatedTokenAddressSync,
} from '@solana/spl-token'
import { createInitializeInstruction, pack } from '@solana/spl-token-metadata'

import Scene from './components/Scene.jsx'
import { explorer } from './components/History.jsx'
import { useLaunches, useToast } from './context.jsx'
import { parseUnits, shorten } from './hooks.js'

const U64_MAX = 2n ** 64n - 1n
const EMPTY = { name: '', symbol: '', image: '', uri: '', supply: '', decimals: '9' }
const STEPS = ['Build', 'Sign', 'Confirm', 'Done']

/* ───────── forwardRef + useImperativeHandle + useId ───────── */
const Field = forwardRef(function Field({ label, hint, error, ...props }, ref) {
  const id = useId()
  const inputRef = useRef(null)
  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), [])

  return (
    <div className={`field ${error ? 'field-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} ref={inputRef} className="inputText" autoComplete="off" {...props} />
      <small>{error || hint}</small>
    </div>
  )
})

/* ───────── memo: re-renders only when the deferred preview changes ───────── */
const TokenPreview = memo(function TokenPreview({ form }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => {
    setBroken(false)
  }, [form.image])

  const label = (form.symbol || '?').trim().slice(0, 3).toUpperCase()
  return (
    <div className="preview">
      <Scene variant="coin" label={label} className="scene-sm" />
      <h3>{form.name || 'Token name'}</h3>
      <p className="ticker">${(form.symbol || 'SYMBOL').toUpperCase()}</p>
      {form.image && !broken && <img className="preview-img" src={form.image} alt="" onError={() => setBroken(true)} />}
      <dl>
        <div>
          <dt>Supply</dt>
          <dd>{form.supply && !Number.isNaN(Number(form.supply)) ? Number(form.supply).toLocaleString() : '—'}</dd>
        </div>
        <div>
          <dt>Decimals</dt>
          <dd>{form.decimals || '—'}</dd>
        </div>
        <div>
          <dt>Standard</dt>
          <dd>Token-2022</dd>
        </div>
      </dl>
    </div>
  )
})

function Stepper({ stage }) {
  return (
    <ol className="stepper">
      {STEPS.map((s, i) => (
        <li key={s} className={i < stage ? 'done' : i === stage ? 'active' : ''}>
          <span>{i < stage ? '✓' : i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  )
}

export default function TokenLaunchpad() {
  const { connection } = useConnection()
  const wallet = useWallet()
  const { push } = useToast()
  const { dispatch } = useLaunches()

  const [form, setForm] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [stage, setStage] = useState(-1) // -1 idle, 0..3 progress
  const [result, setResult] = useState(null)

  const nameRef = useRef(null)

  // Deferred copy keeps typing snappy while the 3D preview updates at lower priority
  const deferredForm = useDeferredValue(form)

  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  const errors = useMemo(() => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    else if (form.name.trim().length > 32) e.name = 'Max 32 characters'
    if (!form.symbol.trim()) e.symbol = 'Required'
    else if (form.symbol.trim().length > 10) e.symbol = 'Max 10 characters'
    if (form.image && !/^https?:\/\//i.test(form.image)) e.image = 'Must start with http(s)://'
    if (form.uri && !/^https?:\/\//i.test(form.uri)) e.uri = 'Must start with http(s)://'
    const d = Number(form.decimals)
    if (!Number.isInteger(d) || d < 0 || d > 9) e.decimals = '0–9'
    try {
      if (!form.supply) e.supply = 'Required'
      else {
        const raw = parseUnits(form.supply, Number.isInteger(d) ? d : 0)
        if (raw <= 0n) e.supply = 'Must be greater than 0'
        else if (raw > U64_MAX) e.supply = 'Too large for u64'
      }
    } catch (err) {
      e.supply = err.message
    }
    return e
  }, [form])

  const valid = Object.keys(errors).length === 0

  const onChange = useCallback((e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }, [])
  const onBlur = useCallback((e) => setTouched((t) => ({ ...t, [e.target.name]: true })), [])
  const err = (k) => (touched[k] ? errors[k] : undefined)

  async function createToken(e) {
    e.preventDefault()
    setTouched({ name: 1, symbol: 1, image: 1, uri: 1, supply: 1, decimals: 1 })
    if (!wallet.publicKey) return push('Connect your wallet first', 'error')
    if (!valid) return push('Fix the highlighted fields', 'error')

    try {
      setStage(0)
      setResult(null)
      const decimals = Number(form.decimals)
      const amount = parseUnits(form.supply, decimals)

      // 1. Fresh mint keypair + metadata (Token-2022 metadata-pointer extension)
      const mintKeypair = Keypair.generate()
      const metadata = {
        mint: mintKeypair.publicKey,
        name: form.name.trim(),
        symbol: form.symbol.trim().toUpperCase(),
        uri: form.uri.trim() || form.image.trim(),
        additionalMetadata: [],
      }

      const mintLen = getMintLen([ExtensionType.MetadataPointer])
      const metadataLen = TYPE_SIZE + LENGTH_SIZE + pack(metadata).length
      const lamports = await connection.getMinimumBalanceForRentExemption(mintLen + metadataLen)

      // 2. The user's wallet is the payer + every authority, so THEY approve and pay
      const ata = getAssociatedTokenAddressSync(mintKeypair.publicKey, wallet.publicKey, false, TOKEN_2022_PROGRAM_ID)

      const tx = new Transaction().add(
        SystemProgram.createAccount({
          fromPubkey: wallet.publicKey,
          newAccountPubkey: mintKeypair.publicKey,
          space: mintLen,
          lamports,
          programId: TOKEN_2022_PROGRAM_ID,
        }),
        createInitializeMetadataPointerInstruction(
          mintKeypair.publicKey,
          wallet.publicKey,
          mintKeypair.publicKey,
          TOKEN_2022_PROGRAM_ID
        ),
        createInitializeMintInstruction(mintKeypair.publicKey, decimals, wallet.publicKey, null, TOKEN_2022_PROGRAM_ID),
        createInitializeInstruction({
          programId: TOKEN_2022_PROGRAM_ID,
          mint: mintKeypair.publicKey,
          metadata: mintKeypair.publicKey,
          name: metadata.name,
          symbol: metadata.symbol,
          uri: metadata.uri,
          mintAuthority: wallet.publicKey,
          updateAuthority: wallet.publicKey,
        }),
        // 3. Create the user's associated token account and mint the supply into it
        createAssociatedTokenAccountInstruction(
          wallet.publicKey,
          ata,
          wallet.publicKey,
          mintKeypair.publicKey,
          TOKEN_2022_PROGRAM_ID
        ),
        createMintToInstruction(mintKeypair.publicKey, ata, wallet.publicKey, amount, [], TOKEN_2022_PROGRAM_ID)
      )

      const latest = await connection.getLatestBlockhash()
      tx.feePayer = wallet.publicKey
      tx.recentBlockhash = latest.blockhash
      tx.partialSign(mintKeypair)

      setStage(1)
      const signature = await wallet.sendTransaction(tx, connection)

      setStage(2)
      await connection.confirmTransaction({ signature, ...latest }, 'confirmed')

      const mint = mintKeypair.publicKey.toBase58()
      setStage(3)
      setResult({ mint, ata: ata.toBase58(), signature })
      dispatch({
        type: 'add',
        launch: { mint, name: metadata.name, symbol: metadata.symbol, signature, at: Date.now() },
      })
      push(`${metadata.name} launched 🚀`, 'success', explorer(`tx/${signature}`))
    } catch (error) {
      console.error(error)
      setStage(-1)
      push(error?.message?.slice(0, 140) || 'Transaction failed', 'error')
    }
  }

  const busy = stage >= 0 && stage < 3

  return (
    <div className="grid">
      <form className="card" onSubmit={createToken} noValidate>
        <div className="row">
          <Field ref={nameRef} label="Name" name="name" placeholder="Pepsi coin" value={form.name} onChange={onChange} onBlur={onBlur} error={err('name')} />
          <Field label="Symbol" name="symbol" placeholder="Pepsi" value={form.symbol} onChange={onChange} onBlur={onBlur} error={err('symbol')} />
        </div>
        <Field label="Image URL" name="image" placeholder="https://…/logo.png" value={form.image} onChange={onChange} onBlur={onBlur} error={err('image')} hint="Shown in the preview and used as the metadata URI by default" />
        <Field label="Metadata JSON URI (optional)" name="uri" placeholder="https://…/metadata.json" value={form.uri} onChange={onChange} onBlur={onBlur} error={err('uri')} hint="Overrides the image URL on-chain" />
        <div className="row">
          <Field label="Initial supply" name="supply" inputMode="decimal" placeholder="1000000" value={form.supply} onChange={onChange} onBlur={onBlur} error={err('supply')} />
          <Field label="Decimals" name="decimals" inputMode="numeric" placeholder="9" value={form.decimals} onChange={onChange} onBlur={onBlur} error={err('decimals')} />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={busy || !wallet.connected}>
          {!wallet.connected ? 'Connect wallet to continue' : busy ? 'Launching…' : 'Create a token'}
        </button>

        {stage >= 0 && <Stepper stage={stage} />}

        {result && (
          <div className="result">
            <p>
              Mint <code>{shorten(result.mint, 8)}</code>
            </p>
            <div className="launch-actions">
              <a className="btn btn-ghost" href={explorer(`address/${result.mint}`)} target="_blank" rel="noreferrer">
                Token ↗
              </a>
              <a className="btn btn-ghost" href={explorer(`tx/${result.signature}`)} target="_blank" rel="noreferrer">
                Transaction ↗
              </a>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setForm(EMPTY)
                  setTouched({})
                  setStage(-1)
                  setResult(null)
                  nameRef.current?.focus()
                }}
              >
                Launch another
              </button>
            </div>
          </div>
        )}
      </form>

      <aside className="card card-sticky">
        <TokenPreview form={deferredForm} />
      </aside>
    </div>
  )
}
