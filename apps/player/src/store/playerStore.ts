import { create } from 'zustand'
import type { PlayOutcome } from '@gamifyos/types'
import type { CampaignCanvas } from '@gamifyos/types'

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'outcome' | 'error' | 'ended' | 'not-found' | 'unauthorized'

interface PlayerState {
  status: PlayerStatus
  campaign: CampaignCanvas | null
  currentStepIndex: number
  outcome: PlayOutcome | null
  formData: Record<string, string>
  errorMessage: string | null
  
  setStatus: (status: PlayerStatus) => void
  setCampaign: (campaign: CampaignCanvas) => void
  setOutcome: (outcome: PlayOutcome) => void
  updateFormData: (key: string, value: string) => void
  setFormData: (data: Record<string, string>) => void
  nextStep: () => void
  setError: (message: string) => void
  reset: () => void
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  status: 'idle',
  campaign: null,
  currentStepIndex: 0,
  outcome: null,
  formData: {},
  errorMessage: null,

  setStatus: (status) => set({ status }),
  
  setCampaign: (campaign) => set({ campaign, status: 'idle' }),
  
  setOutcome: (outcome) => set({ outcome, status: 'outcome' }),
  
  updateFormData: (key, value) => set({ formData: { ...get().formData, [key]: value } }),
  
  setFormData: (data) => set({ formData: data }),
  
  nextStep: () => {
    const { campaign, currentStepIndex } = get()
    if (!campaign) return
    
    const nextIndex = currentStepIndex + 1
    if (nextIndex >= campaign.steps.length) {
      set({ status: 'ended' })
    } else {
      set({ currentStepIndex: nextIndex, outcome: null, status: 'idle' })
    }
  },
  
  setError: (message) => set({ errorMessage: message, status: 'error' }),
  
  reset: () => set({
    status: 'idle',
    campaign: null,
    currentStepIndex: 0,
    outcome: null,
    formData: {},
    errorMessage: null,
  }),
}))
