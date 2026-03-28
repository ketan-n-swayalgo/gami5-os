import type { CampaignCanvas } from './campaign'
import type { MerchantPublic } from './merchant'
import type { PlayOutcome } from './reward'

export interface LoginRequest { email: string; password: string }
export interface LoginResponse { token: string; merchant: MerchantPublic }

export interface RegisterRequest { email: string; password: string; name: string }
export interface RegisterResponse { token: string; merchant: MerchantPublic }

export interface CreateCampaignRequest { name: string; gameId: string }
export interface CreateCampaignResponse { id: string; campaign: CampaignCanvas }

export interface UpdateCampaignRequest { canvas: CampaignCanvas }
export interface UpdateCampaignResponse { campaign: CampaignCanvas }

export interface GetCampaignConfigResponse {
  campaign: CampaignCanvas
}

export interface StartSessionRequest {
  uid: string
}
export interface StartSessionResponse {
  sessionId: string
  sessionToken: string
}

export interface SettleSessionRequest {
  sessionToken: string
  score?: number
  events?: Array<{ type: string; timestamp: number; data?: Record<string, unknown> }>
}
export interface SettleSessionResponse {
  outcome: PlayOutcome
}

export interface WebhookPayload {
  event: 'reward.won' | 'reward.lost' | 'play.completed'
  campaignId: string
  sessionId: string
  uid: string
  reward: {
    tierId: string
    label: string
    value: number | string
    type: string
  } | null
  timestamp: string
  signature: string
}

export interface GameLibraryItem {
  id: string
  name: string
  version: string
  thumbnail: string
  description: string
  outcomeMode: 'chance' | 'skill' | 'hybrid'
  tags: string[]
}
