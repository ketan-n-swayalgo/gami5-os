import { useState, useRef, useCallback } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement as CanvasElementType } from '@gamifyos/types'
import CanvasElement from './CanvasElement'

const PRESETS = [
  { label: 'Mobile', width: 390, height: 844 },
  { label: 'Tablet', width: 768, height: 1024 },
  { label: 'Desktop', width: 1024, height: 680 },
]

export default function Canvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [presetIndex, setPresetIndex] = useState(0)
  
  const campaign = useEditorStore(s => s.campaign)
  const currentStepIndex = useEditorStore(s => s.currentStepIndex)
  const selectedElementId = useEditorStore(s => s.selectedElementId)
  const selectElement = useEditorStore(s => s.selectElement)
  const scaleElements = useEditorStore(s => s.scaleElements)
  const setCanvasSize = useEditorStore(s => s.setCanvasSize)
  const canvasSize = useEditorStore(s => s.canvasSize)

  const currentStep = campaign?.steps[currentStepIndex]
  const elements = currentStep?.elements ?? []
  const preset = PRESETS[presetIndex]!
  const canvasBg = campaign?.canvasConfig?.backgroundColor || '#1e293b'

  const handlePresetChange = (index: number) => {
    const newPreset = PRESETS[index]
    if (!newPreset) return
    
    if (elements.length > 0 && (canvasSize.width !== newPreset.width || canvasSize.height !== newPreset.height)) {
      scaleElements(canvasSize.width, canvasSize.height, newPreset.width, newPreset.height)
    } else {
      setCanvasSize(newPreset.width, newPreset.height)
    }
    
    selectElement(null)
    setPresetIndex(index)
  }

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    if (target === canvasRef.current || target === containerRef.current) {
      selectElement('__canvas__')
    }
  }, [selectElement])

  const isCanvasSelected = selectedElementId === '__canvas__'

  if (!campaign) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900">
        <p className="text-slate-500">Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-900 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">Canvas:</span>
          <div className="flex bg-slate-700 rounded-lg p-1 gap-1">
            {PRESETS.map((p, i) => (
              <button
                key={p.label}
                onClick={() => handlePresetChange(i)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                  presetIndex === i
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-600'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="text-xs text-slate-500">
          {preset.width} × {preset.height} • {elements.length} elements
        </div>
      </div>

      {/* Canvas Container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto bg-slate-950 flex items-center justify-center p-4"
        onClick={handleCanvasClick}
      >
        <div 
          ref={canvasRef}
          className={`relative shadow-2xl transition-all duration-200 origin-center ${
            isCanvasSelected ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-slate-950' : ''
          }`}
          style={{
            width: preset.width,
            height: preset.height,
            backgroundColor: canvasBg,
          }}
        >
          {elements.map((element: CanvasElementType) => (
            <CanvasElement
              key={element.id}
              element={element}
              isSelected={selectedElementId === element.id}
              canvasRef={canvasRef}
            />
          ))}

          {elements.length === 0 && !isCanvasSelected && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 pointer-events-none">
              <p className="text-sm">Add elements from the left panel</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
