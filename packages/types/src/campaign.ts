import { z } from 'zod'

export type ElementType =
  | 'background'
  | 'headline'
  | 'subheadline'
  | 'image'
  | 'button'
  | 'game-slot'
  | 'form-field'
  | 'spacer'

export interface CanvasElement {
  id: string
  type: ElementType
  x: number
  y: number
  w: number
  h: number
  locked: boolean
  visible: boolean
  props: ElementProps[ElementType]
}

export interface ElementProps {
  'background': {
    color: string
    image?: string | null
    imageOpacity?: number
    imageSize?: 'cover' | 'contain' | 'fill'
  }
  'headline': {
    text: string
    color: string
    fontSize: number
    fontWeight: '400' | '500' | '600' | '700' | '800' | '900'
    fontFamily: string
    align: 'left' | 'center' | 'right'
    lineHeight?: number
    letterSpacing?: number
  }
  'subheadline': {
    text: string
    color: string
    fontSize: number
    fontWeight: '400' | '500' | '600' | '700'
    fontFamily: string
    align: 'left' | 'center' | 'right'
  }
  'image': {
    src: string
    alt?: string
    objectFit: 'cover' | 'contain' | 'fill'
    borderRadius?: number
    opacity?: number
  }
  'button': {
    label: string
    color: string
    backgroundColor: string
    borderRadius?: number
    fontSize?: number
    fontWeight?: '400' | '500' | '600' | '700'
    action: ButtonAction
  }
  'game-slot': Record<string, never>
  'form-field': {
    label: string
    placeholder?: string
    fieldType: 'text' | 'email' | 'phone' | 'number'
    required: boolean
    fieldKey: string
  }
  'spacer': {
    color?: string
  }
}

export type ButtonAction =
  | { type: 'next-step' }
  | { type: 'url'; url: string }
  | { type: 'close' }

export type StepType = 'pre-game' | 'game' | 'post-game'

export interface CampaignStep {
  id: string
  type: StepType
  order: number
  elements: CanvasElement[]
}

export type RewardType = 'cash' | 'coupon' | 'points' | 'gift' | 'custom' | 'none'

export interface RewardTier {
  id: string
  label: string
  value: number | string
  type: RewardType
  probability: number
  remaining: number
  totalAllocated: number
}

export interface CampaignBehavior {
  rewardPool: RewardTier[]
  totalPlays: number
  playsPerUser: number
  startAt: string
  endAt: string
}

export type GameConfig = {
  visuals: Record<string, unknown>
  behavior: Record<string, unknown>
}

export interface CampaignCanvas {
  id?: string
  merchantId: string
  name: string
  gameId: string
  gameConfig: GameConfig
  steps: CampaignStep[]
  behavior: CampaignBehavior
  status: 'draft' | 'published' | 'ended' | 'paused'
  canvasConfig?: {
    backgroundColor?: string
  }
  createdAt?: string
  updatedAt?: string
}

export const RewardTierSchema = z.object({
  id: z.string(),
  label: z.string().min(1).max(50),
  value: z.union([z.number(), z.string()]),
  type: z.enum(['cash', 'coupon', 'points', 'gift', 'custom', 'none']),
  probability: z.number().min(0).max(1),
  remaining: z.number().int().min(0),
  totalAllocated: z.number().int().min(0),
})

export const CampaignBehaviorSchema = z.object({
  rewardPool: z.array(RewardTierSchema).min(1),
  totalPlays: z.number().int().positive(),
  playsPerUser: z.number().int().positive().default(1),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
})

export const CampaignCanvasSchema = z.object({
  merchantId: z.string(),
  name: z.string().min(1).max(100),
  gameId: z.string(),
  gameConfig: z.object({
    visuals: z.record(z.unknown()),
    behavior: z.record(z.unknown()),
  }),
  steps: z.array(z.object({
    id: z.string(),
    type: z.enum(['pre-game', 'game', 'post-game']),
    order: z.number().int(),
    elements: z.array(z.record(z.unknown())),
  })),
  behavior: CampaignBehaviorSchema,
  status: z.enum(['draft', 'published', 'ended', 'paused']).default('draft'),
})
