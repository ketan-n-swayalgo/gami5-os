import { Routes, Route } from 'react-router-dom'
import CampaignPage from './pages/CampaignPage'

function App() {
  return (
    <Routes>
      <Route path="/c/:campaignId" element={<CampaignPage />} />
    </Routes>
  )
}

export default App
