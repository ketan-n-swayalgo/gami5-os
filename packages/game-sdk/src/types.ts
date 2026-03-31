import type { GameConfigSchema } from './config-schema'
import type { GameConfig, PlayOutcome } from '@gamifyos/types'

export type GameEvent = {
  type: string
  timestamp: number
  data?: Record<string, unknown>
}

export interface GameModule {
  id: string
  name: string
  version: string
  outcomeMode: 'chance' | 'skill' | 'hybrid'
  thumbnail: string
  configSchema: GameConfigSchema
  mount(
    container: HTMLElement,
    config: GameConfig,
    sdk: GameSDK
  ): GameInstance
}

export interface GameInstance {
  destroy(): void
}

export interface GameSDK {
  requestPlay(): Promise<PlayOutcome>
  settlePlay(score: number, events?: GameEvent[]): Promise<PlayOutcome>
  onReady(callback: () => void): void
  onComplete(outcome: PlayOutcome): void
}
