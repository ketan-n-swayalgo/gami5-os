import type { GameSDK, GameEvent } from './types'
import type { PlayOutcome } from '@gamifyos/types'
import type { StartSessionResponse, SettleSessionResponse } from '@gamifyos/types'

export class GameSDKClient implements GameSDK {
  private apiUrl: string
  private campaignId: string
  private uid: string
  private sessionToken: string | null = null
  private readyCallback?: () => void
  private completeCallback?: (outcome: PlayOutcome) => void

  constructor(params: { apiUrl: string; campaignId: string; uid: string }) {
    this.apiUrl = params.apiUrl
    this.campaignId = params.campaignId
    this.uid = params.uid
  }

  onReady(callback: () => void): void {
    this.readyCallback = callback
  }

  onComplete(outcome: PlayOutcome): void {
    this.completeCallback?.(outcome)
  }

  _setCompleteHandler(handler: (outcome: PlayOutcome) => void): void {
    this.completeCallback = handler
  }

  _notifyReady(): void {
    this.readyCallback?.()
  }

  async requestPlay(): Promise<PlayOutcome> {
    const startRes = await fetch(
      `${this.apiUrl}/campaigns/${this.campaignId}/sessions/start`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: this.uid }),
      }
    )
    if (!startRes.ok) {
      const err = await startRes.json()
      throw new Error(err.message ?? 'Failed to start session')
    }
    const startData: StartSessionResponse = await startRes.json()
    this.sessionToken = startData.sessionToken

    const settleRes = await fetch(
      `${this.apiUrl}/campaigns/${this.campaignId}/sessions/settle`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken: this.sessionToken }),
      }
    )
    if (!settleRes.ok) {
      const err = await settleRes.json()
      throw new Error(err.message ?? 'Failed to settle session')
    }
    const settleData: SettleSessionResponse = await settleRes.json()
    return settleData.outcome
  }

  async settlePlay(score: number, events: GameEvent[] = []): Promise<PlayOutcome> {
    if (!this.sessionToken) {
      throw new Error('No active session. Call startSession first for skill games.')
    }
    const res = await fetch(
      `${this.apiUrl}/campaigns/${this.campaignId}/sessions/settle`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken: this.sessionToken, score, events }),
      }
    )
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message ?? 'Failed to settle session')
    }
    const data: SettleSessionResponse = await res.json()
    return data.outcome
  }
}
