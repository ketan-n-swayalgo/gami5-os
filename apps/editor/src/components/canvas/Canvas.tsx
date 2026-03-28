import { useRef, useState, useCallback } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement as CanvasElementType } from '@gamifyos/types'
import CanvasElement from './CanvasElement'
import { cn } from '@gamifyos/ui'

export const CANVAS_WIDTH = 390
export const CANVAS_HEIGHT = 844

export default function Canvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const { campaign, selectElement, selectedElementId } = useEditorStore()

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === containerRef.current) {
      selectElement(null)
    }
  }, [selectElement])

  const currentStep = campaign?.steps[0]
  const elements = currentStep?.elements ?? []

  return (
    <div className="flex-1 flex items-center justify-center bg-gray-800 overflow-auto p-4">
      <div className="relative" style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}>
        <div
          ref={containerRef}
          className={cn(
            'relative bg-gray-900 overflow-hidden cursor-default',
            'border-2 border-transparent',
            selectedElementId === null && 'border-blue-500/50'
          )}
          style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
          onClick={handleCanvasClick}
        >
          {elements.map((element: CanvasElementType) => (
            <CanvasElement
              key={element.id}
              element={element}
              isSelected={selectedElementId === element.id}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
