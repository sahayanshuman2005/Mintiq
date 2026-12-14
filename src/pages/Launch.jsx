import TokenLaunchpad from '../TokenLaunchpad.jsx'

export default function Launch() {
  return (
    <main className="section page-narrow">
      <p className="eyebrow">Create</p>
      <h1 className="h1">Design your token</h1>
      <p className="lead">Fill in the details, watch the 3D coin update live, then approve once in your wallet.</p>
      <TokenLaunchpad />
    </main>
  )
}
