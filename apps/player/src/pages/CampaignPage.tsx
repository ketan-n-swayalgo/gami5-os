import { useParams, useSearchParams } from 'react-router-dom'

export default function CampaignPage() {
  const { campaignId } = useParams()
  const [searchParams] = useSearchParams()
  const uid = searchParams.get('uid') ?? 'anonymous'

  return (
    <div className="w-[390px] h-[844px] bg-gray-950 text-white overflow-hidden">
      <div className="flex items-center justify-center h-full">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold mb-4">Campaign Player</h1>
          <p className="text-gray-400 mb-2">Campaign ID: {campaignId}</p>
          <p className="text-gray-400">User ID: {uid}</p>
          <p className="text-gray-500 mt-8">Campaign loading...</p>
        </div>
      </div>
    </div>
  )
}
