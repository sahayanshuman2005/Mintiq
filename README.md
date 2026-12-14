# Mintiq

A Solana token launchpad. Design a token, watch a live 3D preview update as you type, then create it with a single wallet approval.

**Live site:** https://mintiq-token-launchpad.vercel.app/

<img width="1280" height="800" alt="mintiq thumbnail" src="https://github.com/user-attachments/assets/238636ca-d1ce-4690-918a-a413ac2c98a3" />


> Mintiq runs on **Solana devnet** only. Tokens created here have no real value, which makes it a safe place to experiment.

## What it does

You connect a wallet, fill in a token's name, symbol, image, supply and decimals, and approve one transaction. That transaction:

1. Creates the mint account
2. Initializes the Token-2022 metadata pointer
3. Initializes the mint
4. Writes the name, symbol and URI into the mint's on-chain metadata
5. Creates your associated token account
6. Mints the full supply to you

Your wallet pays the fees and holds every authority (mint authority, metadata update authority and the whole supply). Nothing is custodial.

## Features

- **One approval.** All six instructions run in a single transaction instead of three separate prompts.
- **Token-2022 with on-chain metadata.** Name, symbol and URI live inside the mint through the metadata-pointer extension, so no separate metadata program is needed.
- **Live 3D preview.** A three.js coin on the Launch page updates with your symbol as you type.
- **Careful input handling.** Supply is parsed from exact decimal strings (no floating-point rounding), checked against the u64 limit, and every field is validated before anything touches the chain.
- **Progress tracking.** A step tracker walks through Build, Sign, Confirm and Done, with Solana Explorer links when it finishes.
- **Launch history.** Tokens you create are listed on the My Tokens page with copy and explorer actions. History is stored in your browser only.
- **Devnet airdrop.** Request 1 devnet SOL from the navigation bar once your wallet is connected.
- **Five pages.** Home, Launch, My Tokens, How it works and About, each loaded on demand.

## Wallets

Mintiq uses the Solana wallet adapter with `wallets={[]}`, so any wallet that supports the Solana Wallet Standard is detected automatically. Phantom, Backpack and MetaMask (Solana) all work this way.

To add a custom adapter, export it from `src/nexusAdapter.js`:

```js
import { MyWalletAdapter } from 'my-wallet-adapter'

export const nexusWallets = [new MyWalletAdapter({ network: 'devnet' })]
```

The list is passed to `<WalletProvider>` in `src/App.jsx`.

## Tech stack

| Area | Tools |
| --- | --- |
| App | React 18, Vite, React Router 6 |
| Solana | `@solana/web3.js`, `@solana/spl-token`, `@solana/spl-token-metadata` |
| Wallets | `@solana/wallet-adapter-react`, `-react-ui`, `-base`, `-wallets` |
| 3D | three.js, `@react-three/fiber`, `@react-three/drei` |
| Tooling | `vite-plugin-node-polyfills` (Buffer and other Node APIs in the browser) |

React features used include context with `useReducer`, `useMemo`, `useCallback`, `useDeferredValue`, `useId`, `useLayoutEffect`, `useImperativeHandle` with `forwardRef`, `useSyncExternalStore`, `memo`, `lazy` with `Suspense`, an error boundary and a portal for toasts.

## Getting started

You need Node.js 18 or newer and a Solana wallet browser extension set to **devnet**.

```bash
git clone https://github.com/sahayanshuman2005/Mintiq.git
cd Mintiq
npm install
npm run dev
```

Open the local URL that Vite prints (usually http://localhost:5173).

Other scripts:

```bash
npm run build     # production build in dist/
npm run preview   # serve the production build locally
```

### Using the app

1. Switch your wallet to **devnet**.
2. Click **Select Wallet** and connect.
3. Use **+ Airdrop** if you need devnet SOL (the faucet is rate-limited; https://faucet.solana.com is a fallback).
4. Go to **Launch**, fill in the form and click **Create a token**.
5. Approve the transaction in your wallet. Open the result in Solana Explorer or find it later under **My Tokens**.

## Project structure

```
src/
  App.jsx               Providers, routes, lazy-loaded pages
  TokenLaunchpad.jsx    Token creation form, validation and transaction
  context.jsx           Toast and launch-history contexts
  hooks.js              Balance, online status and amount-parsing helpers
  nexusAdapter.js       Extension point for custom wallet adapters
  components/
    Layout.jsx          Navigation, background and footer
    Scene.jsx           Lazy wrapper for the 3D scenes
    Scene3D.jsx         three.js coin, orbit rings and gems
    DefiChart.jsx       Animated candlestick and trend-line chart
    History.jsx         Launch history list
    Reveal.jsx          Scroll-in animation
    ErrorBoundary.jsx
  pages/
    Home.jsx  Launch.jsx  MyTokens.jsx  HowItWorks.jsx  About.jsx
public/images/          DeFi illustrations (SVG)
```

## Deploying

The project deploys to Vercel as a static Vite app. `vercel.json` rewrites every path to `index.html` so direct links to routes such as `/launch` work.

## Notes and limitations

- **Devnet only.** The RPC endpoint is `https://api.devnet.solana.com`, set in `src/App.jsx`. Moving to mainnet needs a mainnet endpoint, a dedicated RPC provider and a careful review of fees and authorities first.
- **Metadata URI.** On-chain metadata stores a single URI. If you only provide an image URL, that is stored. If you provide a metadata JSON URL, it takes priority.
- **History is local.** The My Tokens list lives in your browser's `localStorage`. The tokens themselves are on-chain.
- **Never share a seed phrase.** The app never asks for one.

## Troubleshooting

- **`npm install` prints peer-dependency and deprecation warnings.** These come from older wallet packages that request older React versions. npm resolves them and the app is not affected.
- **"install-scripts blocked" notice.** Native add-ons such as `bufferutil` fall back to pure JavaScript. If the dev server fails with an esbuild error, run `npm install-scripts approve esbuild` and then `npm rebuild esbuild`.
- **Airdrop fails.** The devnet faucet is rate-limited. Wait a bit or use https://faucet.solana.com.
- **Blank page or error card.** Open the browser console (F12) and check the red error. Make sure you are on a recent Node version.

## Ideas for what's next

- Mainnet support with a configurable RPC endpoint
- Optional authority revocation (freeze and mint authority) after launch
- Metadata JSON generation and upload
- Showing the wallet's existing token balances

## Contributing

Issues and pull requests are welcome. For larger changes, open an issue first to discuss what you would like to change.
