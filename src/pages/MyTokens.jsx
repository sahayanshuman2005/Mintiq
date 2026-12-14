import History from '../components/History.jsx'
import { useLaunches } from '../context.jsx'

export default function MyTokens() {
  const { launches } = useLaunches()
  return (
    <main className="section page-narrow">
      <p className="eyebrow">History</p>
      <h1 className="h1">My tokens</h1>
      <p className="lead">
        {launches.length ? `${launches.length} token${launches.length === 1 ? '' : 's'} launched from this browser.` : 'Your launches live here.'}
      </p>
      <div className="card">
        <History />
      </div>
    </main>
  )
}
