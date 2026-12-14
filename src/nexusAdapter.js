// ─────────────────────────────────────────────────────────────
// Nexus wallet adapter hook-up
//
// Your Nexus site (nexus-wallet-adapter.vercel.app) says Phantom, Backpack and
// MetaMask (Solana) are "detected automatically" — that is the Solana Wallet
// Standard. <WalletProvider wallets={[]}> already discovers every Wallet
// Standard wallet, so those three work with zero extra code.
//
// If Nexus ships as its own package/class, add it here and it is passed to
// <WalletProvider> in App.jsx:
//
//   import { NexusWalletAdapter } from 'your-nexus-package'
//   export const nexusWallets = [new NexusWalletAdapter({ network: 'devnet' })]
//
// (I could not find a published package name on the site, so the list starts empty.)
// ─────────────────────────────────────────────────────────────
export const nexusWallets = []
