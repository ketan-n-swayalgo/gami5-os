import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/lib/api'
import type { GameLibraryItem, CampaignCanvas } from '@gamifyos/types'

const DEFAULT_GAMES: GameLibraryItem[] = [
  {
    id: 'spin-wheel',
    name: 'Spin Wheel',
    version: '1.0.0',
    thumbnail: '',
    description: 'Classic prize wheel with customizable slices',
    outcomeMode: 'chance',
    tags: ['popular', 'spin', 'luck'],
  },
  {
    id: 'mystery-box',
    name: 'Mystery Box',
    version: '1.0.0',
    thumbnail: '',
    description: 'Exciting mystery box with hidden prizes',
    outcomeMode: 'chance',
    tags: ['mystery', 'excitement'],
  },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [games, setGames] = useState<GameLibraryItem[]>(DEFAULT_GAMES)
  const [campaigns, setCampaigns] = useState<CampaignCanvas[]>([])
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    loadData()
  }, [token])

  const loadData = async () => {
    if (!token) return
    
    try {
      const [gamesRes, campaignsRes] = await Promise.all([
        api.get('/games'),
        api.get('/campaigns'),
      ])
      if (gamesRes.data.games) setGames(gamesRes.data.games)
      if (campaignsRes.data.campaigns) setCampaigns(campaignsRes.data.campaigns)
    } catch (err) {
      console.error('Failed to load data:', err)
    }
  }

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const email = (form.elements.namedItem('email') as HTMLInputElement).value
    const password = (form.elements.namedItem('password') as HTMLInputElement).value

    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      setToken(data.token)
    } catch (err) {
      alert('Login failed')
    }
  }

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const name = (form.elements.namedItem('name') as HTMLInputElement).value
    const email = (form.elements.namedItem('email') as HTMLInputElement).value
    const password = (form.elements.namedItem('password') as HTMLInputElement).value

    try {
      const { data } = await api.post('/auth/register', { name, email, password })
      localStorage.setItem('token', data.token)
      setToken(data.token)
    } catch (err) {
      alert('Registration failed')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setCampaigns([])
  }

  const createCampaign = async (gameId: string) => {
    setLoading(true)
    try {
      const { data } = await api.post('/campaigns', { name: `New ${games.find(g => g.id === gameId)?.name || 'Campaign'}`, gameId })
      navigate(`/editor/${data.id}`)
    } catch (err) {
      alert('Failed to create campaign')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-950 text-white p-8">
        <h1 className="text-3xl font-bold mb-8">GamifyOS Editor</h1>
        
        <div className="max-w-md mx-auto mt-20 space-y-8">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Login</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <input name="email" type="email" placeholder="Email" required className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg" />
              <input name="password" type="password" placeholder="Password" required className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg" />
              <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium">Login</button>
            </form>
          </div>

          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Register</h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <input name="name" type="text" placeholder="Name" required className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg" />
              <input name="email" type="email" placeholder="Email" required className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg" />
              <input name="password" type="password" placeholder="Password" required className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg" />
              <button type="submit" className="w-full py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium">Create Account</button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">GamifyOS Editor</h1>
          <button onClick={handleLogout} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm">Logout</button>
        </div>

        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">Game Library</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {games.map((game) => (
              <div key={game.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors">
                <div className="bg-gray-800 rounded-lg w-full h-32 mb-4 flex items-center justify-center text-4xl">
                  {game.id === 'spin-wheel' ? '🎡' : '📦'}
                </div>
                <h3 className="font-semibold text-lg">{game.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{game.description}</p>
                <div className="flex gap-2 mb-4">
                  {game.tags.map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-gray-800 rounded text-xs text-gray-400">{tag}</span>
                  ))}
                </div>
                <button
                  onClick={() => createCampaign(game.id)}
                  disabled={loading}
                  className="w-full py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 rounded-lg font-medium transition-colors"
                >
                  {loading ? 'Creating...' : 'Create Campaign'}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">Your Campaigns</h2>
          {campaigns.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
              <p className="text-gray-400">No campaigns yet. Create your first campaign above!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {campaigns.map((campaign) => (
                <div key={campaign.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{campaign.name}</h3>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      campaign.status === 'published' ? 'bg-green-600' : 
                      campaign.status === 'draft' ? 'bg-yellow-600' : 'bg-gray-600'
                    }`}>
                      {campaign.status}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">Game: {campaign.gameId}</p>
                  <button
                    onClick={() => navigate(`/editor/${campaign.id}`)}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
                  >
                    Edit Campaign
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
