import type { RewardType } from './campaign'

export interface PlaySession {
  id: string
  campaignId: string
  uid: string
  sessionToken: string
  status: 'active' | 'settled' | 'expired'
  startedAt: string
  settledAt?: string
  outcome?: PlayOutcome
}

export interface PlayOutcome {
  win: boolean
  rewardTierId: string
  rewardLabel: string
  rewardValue: number | string
  rewardType: RewardType
  transactionId: string
}

export interface PlayTransaction {
  id: string
  campaignId: string
  sessionId: string
  uid: string
  win: boolean
  rewardTierId: string
  rewardValue: number | string
  rewardType: RewardType
  createdAt: string
}

export interface GameEvent {
  type: string
  timestamp: number
  data?: Record<string, unknown>
}
