import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import CampaignPage from './pages/CampaignPage'
import { initializeGames } from './lib/gameLoader'

function App() {
  useEffect(() => {
    initializeGames()
  }, [])

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/c/demo" replace />} />
      <Route path="/c/:campaignId" element={<CampaignPage />} />
    </Routes>
  )
}

export default App
