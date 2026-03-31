import type { CampaignStep, PlayOutcome } from '@gamifyos/types'
import { ElementRenderer } from './ElementRenderer'
import { GameContainer } from './GameContainer'

interface Props {
  step: CampaignStep
  campaignId: string
  uid: string
  apiUrl: string
  gameConfig: Record<string, unknown>
  onPlay: () => void
  onOutcome: (outcome: PlayOutcome) => void
  isPlaying: boolean
  onButtonClick: ((action: { type: string; url?: string }) => void) | undefined
  children?: React.ReactNode
}

export function CampaignRenderer({ 
  step, 
  campaignId, 
  uid, 
  apiUrl,
  gameConfig,
  onPlay,
  onOutcome,
  isPlaying,
  onButtonClick,
  children 
}: Props) {
  const sortedElements = [...step.elements].sort((a, b) => {
    const order: Record<string, number> = { background: 0, spacer: 1, headline: 2, subheadline: 3, image: 4, formField: 5, gameSlot: 6, button: 7 }
    return (order[a.type] ?? 5) - (order[b.type] ?? 5)
  })

  return (
    <div className="w-full h-full relative">
      {sortedElements.map((element) => {
        if (element.type === 'game-slot') {
          if (isPlaying) {
            return (
              <div 
                key={element.id} 
                style={{ position: 'absolute', left: element.x, top: element.y, width: element.w, height: element.h }}
              >
                <GameContainer
                  gameId={step.id}
                  campaignId={campaignId}
                  uid={uid}
                  apiUrl={apiUrl}
                  config={gameConfig}
                  onOutcome={onOutcome}
                  onReady={onPlay}
                />
              </div>
            )
          }
          return null
        }

        return (
          <ElementRenderer
            key={element.id}
            element={element}
            onButtonClick={onButtonClick}
          />
        )
      })}
      {children}
    </div>
  )
}
