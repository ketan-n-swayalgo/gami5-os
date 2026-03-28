export interface PlaySession {
  id: string
  campaignId: string
  uid: string
  sessionToken: string
  status: 'active' | 'settled' | 'expired'
  startedAt: string
  settledAt?: string
}

export interface PlayOutcome {
  win: boolean
  rewardTierId: string
  rewardLabel: string
  rewardValue: number | string
  rewardType: string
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
  rewardType: string
  createdAt: string
}

export interface GameEvent {
  type: string
  timestamp: number
  data?: Record<string, unknown>
}
