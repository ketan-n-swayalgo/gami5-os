import { create } from 'zustand'
import type { CampaignCanvas, CanvasElement, ElementType } from '@gamifyos/types'
import { nanoid } from 'nanoid'

interface EditorState {
  campaign: CampaignCanvas | null
  selectedElementId: string | null
  isDirty: boolean
  history: CampaignCanvas[]
  historyIndex: number
  
  setCampaign: (campaign: CampaignCanvas) => void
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
  isDirty: false,
  history: [],
  historyIndex: -1,

  setCampaign: (campaign) => {
    set({ campaign: campaign, isDirty: false, history: [campaign], historyIndex: 0 })
  },

  addElement: (type, element) => {
    const { campaign } = get()
    if (!campaign) return

    const defaults = ELEMENT_DEFAULTS[type]
    const step = campaign.steps[0]
    if (!step) return

    const newElement: CanvasElement = {
      id: nanoid(),
      x: (CANVAS_WIDTH - (element?.w ?? 200)) / 2,
      y: (CANVAS_HEIGHT - (element?.h ?? 60)) / 2,
      w: element?.w ?? 200,
      h: element?.h ?? 60,
      ...defaults,
      props: { ...defaults.props, ...element?.props },
    } as CanvasElement

    set({
      campaign: {
        ...campaign,
        steps: campaign.steps.map((s, i) =>
          i === 0 ? { ...s, elements: [...s.elements, newElement] } : s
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
    const clampedX = Math.max(0, Math.min(CANVAS_WIDTH - 50, x))
    const clampedY = Math.max(0, Math.min(CANVAS_HEIGHT - 50, y))
    get().updateElement(id, { x: clampedX, y: clampedY })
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
}))
