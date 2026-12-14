import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { clusterApiUrl } from '@solana/web3.js'

// wallet adapter imports
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react'
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui'
import '@solana/wallet-adapter-react-ui/styles.css'

import { nexusWallets } from './nexusAdapter.js'
import { LaunchProvider, ToastProvider } from './context.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Layout from './components/Layout.jsx'

// Every page is code-split and loaded on demand
const Home = lazy(() => import('./pages/Home.jsx'))
const Launch = lazy(() => import('./pages/Launch.jsx'))
const MyTokens = lazy(() => import('./pages/MyTokens.jsx'))
const HowItWorks = lazy(() => import('./pages/HowItWorks.jsx'))
const About = lazy(() => import('./pages/About.jsx'))

const ENDPOINT = clusterApiUrl('devnet') // https://api.devnet.solana.com

function NotFound() {
  return (
    <div className="card center-card">
      <h2>404</h2>
      <p className="muted">This page doesn&apos;t exist.</p>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <ConnectionProvider endpoint={ENDPOINT}>
        <WalletProvider wallets={nexusWallets} autoConnect>
          <WalletModalProvider>
            <ToastProvider>
              <LaunchProvider>
                <BrowserRouter>
                  <Suspense fallback={<div className="boot">Loading…</div>}>
                    <Routes>
                      <Route element={<Layout />}>
                        <Route index element={<Home />} />
                        <Route path="launch" element={<Launch />} />
                        <Route path="tokens" element={<MyTokens />} />
                        <Route path="how-it-works" element={<HowItWorks />} />
                        <Route path="about" element={<About />} />
                        <Route path="*" element={<NotFound />} />
                      </Route>
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </LaunchProvider>
            </ToastProvider>
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </ErrorBoundary>
  )
}
