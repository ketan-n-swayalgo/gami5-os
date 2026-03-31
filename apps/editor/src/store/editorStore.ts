import { create } from 'zustand'
import type { CampaignCanvas, CanvasElement, ElementType, StepType } from '@gamifyos/types'
import { nanoid } from 'nanoid'

interface EditorState {
  campaign: CampaignCanvas | null
  selectedElementId: string | null
  currentStepIndex: number
  isDirty: boolean
  history: CampaignCanvas[]
  historyIndex: number
  canvasSize: { width: number; height: number }
  
  setCampaign: (campaign: CampaignCanvas) => void
  importCampaign: (campaign: CampaignCanvas) => void
  addElement: (type: ElementType, element?: Partial<CanvasElement>) => void
  updateElement: (id: string, updates: { x?: number; y?: number; w?: number; h?: number; props?: Record<string, unknown> }) => void
  removeElement: (id: string) => void
  selectElement: (id: string | null) => void
  moveElement: (id: string, x: number, y: number) => void
  resizeElement: (id: string, w: number, h: number) => void
  setDirty: (dirty: boolean) => void
  undo: () => void
  redo: () => void
  saveHistory: () => void
  addStep: (type: StepType) => void
  removeStep: (index: number) => void
  setCurrentStep: (index: number) => void
  updateStep: (index: number, updates: Partial<{ type: StepType; elements: CanvasElement[] }>) => void
  updateCanvasConfig: (updates: { backgroundColor?: string }) => void
  setCanvasSize: (width: number, height: number) => void
  scaleElements: (fromWidth: number, fromHeight: number, toWidth: number, toHeight: number) => void
}

const CANVAS_WIDTH = 390
const CANVAS_HEIGHT = 844

const ELEMENT_DEFAULTS: Record<ElementType, Omit<CanvasElement, 'id' | 'x' | 'y' | 'w' | 'h'>> = {
  background: {
    type: 'background',
    locked: true,
    visible: true,
    props: { color: '#0f0c29' },
  },
  headline: {
    type: 'headline',
    locked: false,
    visible: true,
    props: { text: 'Your Headline', color: '#ffffff', fontSize: 28, fontWeight: '700', fontFamily: 'Inter', align: 'center' },
  },
  subheadline: {
    type: 'subheadline',
    locked: false,
    visible: true,
    props: { text: 'Supporting text', color: '#a0a0a0', fontSize: 16, fontWeight: '400', fontFamily: 'Inter', align: 'center' },
  },
  image: {
    type: 'image',
    locked: false,
    visible: true,
    props: { src: '', objectFit: 'contain' },
  },
  button: {
    type: 'button',
    locked: false,
    visible: true,
    props: { label: 'Click me', color: '#ffffff', backgroundColor: '#7c3aed', borderRadius: 12, fontSize: 16, fontWeight: '600', action: { type: 'next-step' } },
  },
  'game-slot': {
    type: 'game-slot',
    locked: true,
    visible: true,
    props: {},
  },
  'form-field': {
    type: 'form-field',
    locked: false,
    visible: true,
    props: { label: 'Email', fieldType: 'email', required: true, fieldKey: 'email' },
  },
  spacer: {
    type: 'spacer',
    locked: false,
    visible: true,
    props: { color: 'transparent' },
  },
}

export const useEditorStore = create<EditorState>((set, get) => ({
  campaign: null,
  selectedElementId: null,
  currentStepIndex: 0,
  isDirty: false,
  history: [],
  historyIndex: -1,
  canvasSize: { width: 390, height: 844 },

  setCampaign: (campaign) => {
    set({ campaign: campaign, isDirty: false, history: [campaign], historyIndex: 0, currentStepIndex: 0 })
  },

  importCampaign: (campaign) => {
    set({ campaign: campaign, isDirty: true, history: [campaign], historyIndex: 0, currentStepIndex: 0 })
  },

  addElement: (type, element) => {
    const { campaign, currentStepIndex, canvasSize } = get()
    if (!campaign) return

    const defaults = ELEMENT_DEFAULTS[type]
    const step = campaign.steps[currentStepIndex]
    if (!step) return

    const newElement: CanvasElement = {
      id: nanoid(),
      x: (canvasSize.width - (element?.w ?? 200)) / 2,
      y: (canvasSize.height - (element?.h ?? 60)) / 2,
      w: element?.w ?? 200,
      h: element?.h ?? 60,
      ...defaults,
      props: { ...defaults.props, ...element?.props },
    } as CanvasElement

    set({
      campaign: {
        ...campaign,
        steps: campaign.steps.map((s, i) =>
          i === currentStepIndex ? { ...s, elements: [...s.elements, newElement] } : s
        ),
      },
      selectedElementId: newElement.id,
      isDirty: true,
    })
    get().saveHistory()
  },

  updateElement: (id, updates) => {
    const { campaign } = get()
    if (!campaign) return

    set({
      campaign: {
        ...campaign,
        steps: campaign.steps.map((s) => ({
          ...s,
          elements: s.elements.map((el) =>
            el.id === id ? { ...el, ...updates, props: { ...el.props, ...(updates.props || {}) } } : el
          ),
        })),
      },
      isDirty: true,
    })
  },

  removeElement: (id) => {
    const { campaign, selectedElementId } = get()
    if (!campaign) return

    set({
      campaign: {
        ...campaign,
        steps: campaign.steps.map((s) => ({
          ...s,
          elements: s.elements.filter((el) => el.id !== id),
        })),
      },
      selectedElementId: selectedElementId === id ? null : selectedElementId,
      isDirty: true,
    })
    get().saveHistory()
  },

  selectElement: (id) => set({ selectedElementId: id }),

  moveElement: (id, x, y) => {
    // Let CanvasElement handle clamping based on actual canvas size
    get().updateElement(id, { x, y })
  },

  resizeElement: (id, w, h) => {
    get().updateElement(id, { w: Math.max(20, w), h: Math.max(20, h) })
  },

  setDirty: (dirty) => set({ isDirty: dirty }),

  saveHistory: () => {
    const { campaign, history, historyIndex } = get()
    if (!campaign) return
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(JSON.parse(JSON.stringify(campaign)))
    set({ history: newHistory, historyIndex: newHistory.length - 1 })
  },

  undo: () => {
    const { history, historyIndex } = get()
    const prevCampaign = history[historyIndex - 1]
    if (historyIndex > 0 && prevCampaign) {
      set({ campaign: prevCampaign, historyIndex: historyIndex - 1, isDirty: true })
    }
  },

  redo: () => {
    const { history, historyIndex } = get()
    const nextCampaign = history[historyIndex + 1]
    if (historyIndex < history.length - 1 && nextCampaign) {
      set({ campaign: nextCampaign, historyIndex: historyIndex + 1, isDirty: true })
    }
  },

  addStep: (type) => {
    const { campaign, canvasSize } = get()
    if (!campaign) return

    const newStep = {
      id: nanoid(),
      type,
      order: campaign.steps.length,
      elements: [],
    }

    set({
      campaign: {
        ...campaign,
        steps: [...campaign.steps, newStep],
      },
      currentStepIndex: campaign.steps.length,
      isDirty: true,
    })
    get().saveHistory()
  },

  removeStep: (index) => {
    const { campaign, currentStepIndex } = get()
    if (!campaign || campaign.steps.length <= 1) return

    const newSteps = campaign.steps.filter((_, i) => i !== index)
    newSteps.forEach((step, i) => { step.order = i })

    set({
      campaign: {
        ...campaign,
        steps: newSteps,
      },
      currentStepIndex: Math.min(currentStepIndex, newSteps.length - 1),
      isDirty: true,
    })
    get().saveHistory()
  },

  setCurrentStep: (index) => {
    const { campaign } = get()
    if (!campaign || index < 0 || index >= campaign.steps.length) return
    set({ currentStepIndex: index, selectedElementId: null })
  },

  updateStep: (index, updates) => {
    const { campaign } = get()
    if (!campaign) return

    set({
      campaign: {
        ...campaign,
        steps: campaign.steps.map((s, i) =>
          i === index ? { ...s, ...updates } : s
        ),
      },
      isDirty: true,
    })
  },

  updateCanvasConfig: (updates) => {
    const { campaign } = get()
    if (!campaign) return

    set({
      campaign: {
        ...campaign,
        canvasConfig: {
          ...campaign.canvasConfig,
          ...updates,
        },
      },
      isDirty: true,
    })
  },

  setCanvasSize: (width, height) => {
    set({ canvasSize: { width, height } })
  },

  scaleElements: (fromWidth, fromHeight, toWidth, toHeight) => {
    const { campaign, currentStepIndex } = get()
    if (!campaign || fromWidth === 0 || fromHeight === 0) return

    const scaleX = toWidth / fromWidth
    const scaleY = toHeight / fromHeight

    const step = campaign.steps[currentStepIndex]
    if (!step) return

    const scaledElements = step.elements.map(el => ({
      ...el,
      x: Math.round(el.x * scaleX),
      y: Math.round(el.y * scaleY),
      w: Math.round(el.w * scaleX),
      h: Math.round(el.h * scaleY),
    }))

    set({
      campaign: {
        ...campaign,
        steps: campaign.steps.map((s, i) =>
          i === currentStepIndex ? { ...s, elements: scaledElements } : s
        ),
      },
      canvasSize: { width: toWidth, height: toHeight },
      isDirty: true,
    })
  },
}))
