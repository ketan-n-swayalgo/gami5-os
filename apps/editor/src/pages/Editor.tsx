import { useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement as CanvasElementType } from '@gamifyos/types'
import Canvas from '@/components/canvas/Canvas'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'
import TopToolbar from '@/components/toolbar/TopToolbar'
import api from '@/lib/api'

export default function Editor() {
  const { campaignId } = useParams<{ campaignId: string }>()
  const navigate = useNavigate()
  const { setCampaign, campaign, removeElement, selectElement, undo, redo, currentStepIndex } = useEditorStore()

  useEffect(() => {
    if (!campaignId || campaignId === 'new') {
      navigate('/')
      return
    }

    const loadCampaign = async () => {
      try {
        const { data } = await api.get(`/campaigns/${campaignId}`)
        if (data.campaign) {
          // Ensure campaign has at least one empty step
          if (!data.campaign.steps || data.campaign.steps.length === 0) {
            data.campaign.steps = [{
              id: 'step-1',
              type: 'game',
              order: 0,
              elements: []
            }]
          }
          setCampaign(data.campaign)
        }
      } catch (err) {
        console.error('Failed to load campaign:', err)
        navigate('/')
      }
    }

    loadCampaign()
  }, [campaignId, navigate, setCampaign])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

    if (e.key === 'Delete' || e.key === 'Backspace') {
      const { selectedElementId } = useEditorStore.getState()
      if (selectedElementId) {
        const currentStep = campaign?.steps[currentStepIndex]
        const element = currentStep?.elements.find((el: CanvasElementType) => el.id === selectedElementId)
        if (element && !element.locked) {
          removeElement(selectedElementId)
        }
      }
    }

    if (e.key === 'Escape') {
      selectElement(null)
    }

    if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
      e.preventDefault()
      if (e.shiftKey) {
        redo()
      } else {
        undo()
      }
    }
  }, [campaign, currentStepIndex, removeElement, selectElement, undo, redo])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (!campaign) {
    return (
      <div className="h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading campaign...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen bg-slate-950 flex flex-col overflow-hidden">
      <TopToolbar />
      <div className="flex-1 flex overflow-hidden">
        <LeftPanel />
        <Canvas />
        <RightPanel />
      </div>
    </div>
  )
}
