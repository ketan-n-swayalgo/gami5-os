import { Link } from 'react-router-dom'

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <h1 className="text-3xl font-bold mb-8">GamifyOS Editor</h1>
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Game Library</h2>
        <p className="text-gray-400">Game library coming soon...</p>
      </div>
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Your Campaigns</h2>
        <p className="text-gray-400">No campaigns yet.</p>
      </div>
      <Link
        to="/editor/new"
        className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium"
      >
        Create Campaign
      </Link>
    </div>
  )
}
