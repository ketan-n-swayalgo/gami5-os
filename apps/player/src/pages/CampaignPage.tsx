import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { usePlayerStore } from '@/store/playerStore'
import { CampaignRenderer } from '@/components/CampaignRenderer'
import type { CampaignCanvas } from '@gamifyos/types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export default function CampaignPage() {
  const { campaignId } = useParams<{ campaignId: string }>()
  const [searchParams] = useSearchParams()
  const uid = searchParams.get('uid') || 'anonymous'
  
  const { status, campaign, outcome, currentStepIndex, setStatus, setCampaign, setOutcome, nextStep, setError } = usePlayerStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!campaignId) return

    async function loadCampaign() {
      try {
        setLoading(true)
        const res = await fetch(`${API_URL}/campaigns/${campaignId}/config`)
        
        if (!res.ok) {
          if (res.status === 404) {
            setError('Campaign not found')
          } else if (res.status === 401) {
            setError('Campaign is not active')
          } else {
            setError('Failed to load campaign')
          }
          return
        }

        const data = await res.json()
        const loadedCampaign: CampaignCanvas = data.campaign
        
        if (loadedCampaign.status !== 'published') {
          setError('Campaign is not available')
          return
        }

        const now = new Date()
        const startAt = new Date(loadedCampaign.behavior.startAt)
        const endAt = new Date(loadedCampaign.behavior.endAt)
        
        if (now < startAt) {
          setError('Campaign has not started yet')
          return
        }
        
        if (now > endAt) {
          setError('Campaign has ended')
          return
        }

        setCampaign(loadedCampaign)
      } catch {
        setError('Failed to load campaign')
      } finally {
        setLoading(false)
      }
    }

    loadCampaign()
  }, [campaignId])

  const handleButtonClick = (action: { type: string; url?: string }) => {
    if (action.type === 'next-step') {
      nextStep()
    } else if (action.type === 'url' && action.url) {
      window.open(action.url, '_blank')
    } else if (action.type === 'close') {
      window.close()
    }
  }

  if (loading) {
    return (
      <div className="w-[390px] h-[844px] bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading campaign...</p>
        </div>
      </div>
    )
  }

  if (status === 'error' || status === 'not-found' || status === 'ended' || status === 'unauthorized') {
    return (
      <div className="w-[390px] h-[844px] bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-4xl mb-4">
            {status === 'ended' ? '🎉' : status === 'not-found' ? '🔍' : '⚠️'}
          </div>
          <h1 className="text-xl font-bold mb-2">
            {status === 'ended' ? 'Thanks for playing!' : 
             status === 'not-found' ? 'Campaign Not Found' : 
             status === 'unauthorized' ? 'Access Denied' : 'Something went wrong'}
          </h1>
          <p className="text-gray-400">
            {status === 'ended' ? 'You have completed this campaign.' : 
             status === 'not-found' ? 'This campaign does not exist or has been removed.' : 
             status === 'unauthorized' ? 'This campaign is not currently active.' : 
             'Unable to load the campaign. Please try again later.'}
          </p>
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="w-[390px] h-[844px] bg-gray-950 text-white flex items-center justify-center">
        <p className="text-gray-400">No campaign data</p>
      </div>
    )
  }

  const currentStep = campaign.steps[currentStepIndex]
  
  if (!currentStep) {
    return (
      <div className="w-[390px] h-[844px] bg-gray-950 text-white flex items-center justify-center">
        <p className="text-gray-400">Invalid campaign configuration</p>
      </div>
    )
  }

  const isGameStep = currentStep.type === 'game'
  const isLastStep = currentStepIndex === campaign.steps.length - 1

  return (
    <div className="w-[390px] h-[844px] bg-gray-950 text-white overflow-hidden">
      <CampaignRenderer
        step={currentStep}
        campaignId={campaignId!}
        uid={uid}
        apiUrl={API_URL}
        gameConfig={campaign.gameConfig as Record<string, unknown>}
        onPlay={() => setStatus('playing')}
        onOutcome={(result) => {
          setOutcome(result)
          setTimeout(() => {
            if (isLastStep) {
              setStatus('ended')
            } else {
              setStatus('outcome')
            }
          }, 2000)
        }}
        isPlaying={isGameStep && status === 'playing'}
        onButtonClick={handleButtonClick}
      >
        {status === 'outcome' && outcome && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="text-center p-8">
              {outcome.win ? (
                <>
                  <div className="text-5xl mb-4">🎉</div>
                  <h2 className="text-2xl font-bold text-green-400 mb-2">You Won!</h2>
                  <p className="text-xl text-white">{outcome.rewardLabel || 'Congratulations!'}</p>
                  {outcome.rewardValue && (
                    <p className="text-3xl font-bold text-yellow-400 mt-2">
                      {typeof outcome.rewardValue === 'number' ? `₹${outcome.rewardValue}` : outcome.rewardValue}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="text-5xl mb-4">😢</div>
                  <h2 className="text-2xl font-bold text-gray-300 mb-2">Better Luck Next Time!</h2>
                  <p className="text-gray-400">Thank you for playing</p>
                </>
              )}
            </div>
          </div>
        )}

        {status === 'outcome' && !isLastStep && (
          <button
            onClick={nextStep}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 px-8 py-3 bg-purple-600 text-white font-semibold rounded-lg"
          >
            Continue
          </button>
        )}
      </CampaignRenderer>
    </div>
  )
}
