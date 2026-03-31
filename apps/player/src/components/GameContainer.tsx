import { useEffect, useRef, useState } from 'react'
import type { GameInstance, GameModule, GameSDK } from '@gamifyos/game-sdk'
import type { PlayOutcome, GameConfig } from '@gamifyos/types'

interface Props {
  gameId: string
  campaignId: string
  uid: string
  apiUrl: string
  config: Record<string, unknown>
  onOutcome: (outcome: PlayOutcome) => void
  onReady: () => void
}

export function GameContainer({ gameId, campaignId, uid, apiUrl, config, onOutcome, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const instanceRef = useRef<GameInstance | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const sdk = createSDKClient(apiUrl, campaignId, uid, onOutcome)
    
    sdk.onReady(() => {
      onReady()
    })

    const game = (window as unknown as Record<string, GameModule>)[`game_${gameId}`]
    
    if (game && typeof game.mount === 'function') {
      try {
        const instance = game.mount(containerRef.current, config as GameConfig, sdk)
        instanceRef.current = instance
      } catch (err) {
        setError(`Failed to mount game: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    } else {
      setError(`Game "${gameId}" not found`)
    }

    return () => {
      if (instanceRef.current) {
        try {
          instanceRef.current.destroy()
        } catch {
          // Ignore unmount errors
        }
      }
    }
  }, [gameId, campaignId, uid, apiUrl, config, onOutcome, onReady])

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-red-400 text-sm">
        {error}
      </div>
    )
  }

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full"
    />
  )
}

function createSDKClient(
  apiUrl: string, 
  campaignId: string, 
  uid: string, 
  onOutcome: (outcome: PlayOutcome) => void
): GameSDK {
  let sessionToken: string | null = null

  const sdk: GameSDK = {
    requestPlay: async () => {
      const startRes = await fetch(
        `${apiUrl}/campaigns/${campaignId}/sessions/start`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ uid }),
        }
      )
      if (!startRes.ok) {
        const err = await startRes.json()
        throw new Error(err.message ?? 'Failed to start session')
      }
      const startData = await startRes.json()
      sessionToken = startData.sessionToken

      const settleRes = await fetch(
        `${apiUrl}/campaigns/${campaignId}/sessions/settle`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionToken }),
        }
      )
      if (!settleRes.ok) {
        const err = await settleRes.json()
        throw new Error(err.message ?? 'Failed to settle session')
      }
      const settleData = await settleRes.json()
      return settleData.outcome as PlayOutcome
    },
    settlePlay: async (score: number, events = []) => {
      if (!sessionToken) {
        throw new Error('No active session')
      }
      const res = await fetch(
        `${apiUrl}/campaigns/${campaignId}/sessions/settle`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionToken, score, events }),
        }
      )
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message ?? 'Failed to settle session')
      }
      const data = await res.json()
      return data.outcome as PlayOutcome
    },
    onReady: () => {},
    onComplete: (outcome) => {
      onOutcome(outcome)
    },
  }

  return sdk
}
