import { useState, useRef, useCallback } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement as CanvasElementType } from '@gamifyos/types'
import { cn } from '@gamifyos/ui'

interface Props {
  element: CanvasElementType
  isSelected: boolean
}

export default function CanvasElement({ element, isSelected }: Props) {
  const { selectElement, moveElement, updateElement } = useEditorStore()
  const [isDragging, setIsDragging] = useState(false)
  const startPos = useRef({ x: 0, y: 0, elemX: 0, elemY: 0 })

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (element.locked) return
    e.stopPropagation()
    selectElement(element.id)
    setIsDragging(true)
    startPos.current = {
      x: e.clientX,
      y: e.clientY,
      elemX: element.x,
      elemY: element.y,
    }
  }, [element.locked, element.id, element.x, element.y, selectElement])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return
    const dx = e.clientX - startPos.current.x
    const dy = e.clientY - startPos.current.y
    moveElement(element.id, startPos.current.elemX + dx, startPos.current.elemY + dy)
  }, [isDragging, element.id, moveElement])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    if (element.type === 'headline' || element.type === 'subheadline') {
      const newText = prompt('Enter text:', (element.props as { text?: string }).text ?? '')
      if (newText !== null) {
        updateElement(element.id, { props: { ...element.props, text: newText } })
      }
    }
  }, [element, updateElement])

  const handleResize = useCallback((e: React.MouseEvent, deltaX: number, deltaY: number) => {
    e.stopPropagation()
    const newW = Math.max(20, element.w + deltaX)
    const newH = Math.max(20, element.h + deltaY)
    updateElement(element.id, { w: newW, h: newH })
  }, [element.id, element.w, element.h, updateElement])

  return (
    <div
      className={cn(
        'absolute cursor-pointer select-none',
        isDragging && 'cursor-grabbing',
        element.locked && 'cursor-not-allowed',
        isSelected && !element.locked && 'ring-2 ring-blue-500 ring-offset-1'
      )}
      style={{
        left: element.x,
        top: element.y,
        width: element.w,
        height: element.h,
        zIndex: isSelected ? 100 : 1,
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      <ElementContent element={element} />
      
      {isSelected && !element.locked && (
        <>
          <ResizeHandle position="se" onResize={handleResize} />
          <ResizeHandle position="sw" onResize={handleResize} />
          <ResizeHandle position="ne" onResize={handleResize} />
          <ResizeHandle position="nw" onResize={handleResize} />
        </>
      )}
    </div>
  )
}

function ElementContent({ element }: { element: CanvasElementType }) {
  const props = element.props as Record<string, unknown>
  
  switch (element.type) {
    case 'background':
      return (
        <div
          className="w-full h-full"
          style={{ backgroundColor: (props.color as string) || '#0f0c29' }}
        />
      )
    case 'headline':
      return (
        <div
          className="w-full h-full flex items-center justify-center text-center p-2"
          style={{
            color: props.color as string,
            fontSize: props.fontSize as number,
            fontWeight: props.fontWeight as string,
            fontFamily: props.fontFamily as string,
            textAlign: props.align as 'left' | 'center' | 'right',
            lineHeight: 1.2,
          }}
        >
          {props.text as string}
        </div>
      )
    case 'subheadline':
      return (
        <div
          className="w-full h-full flex items-center justify-center text-center p-2"
          style={{
            color: props.color as string,
            fontSize: props.fontSize as number,
            fontWeight: props.fontWeight as string,
            fontFamily: props.fontFamily as string,
            textAlign: props.align as 'left' | 'center' | 'right',
          }}
        >
          {props.text as string}
        </div>
      )
    case 'button':
      return (
        <div
          className="w-full h-full flex items-center justify-center rounded-lg font-semibold"
          style={{
            color: props.color as string,
            backgroundColor: props.backgroundColor as string,
            fontSize: (props.fontSize as number) || 16,
            borderRadius: (props.borderRadius as number) || 8,
          }}
        >
          {props.label as string}
        </div>
      )
    case 'image':
      return props.src ? (
        <img
          src={props.src as string}
          alt={(props.alt as string) || ''}
          className="w-full h-full object-cover rounded"
          style={{ borderRadius: (props.borderRadius as number) || 0 }}
        />
      ) : (
        <div className="w-full h-full border-2 border-dashed border-gray-600 rounded flex items-center justify-center text-gray-500">
          Image
        </div>
      )
    case 'game-slot':
      return (
        <div className="w-full h-full bg-purple-900/50 border-2 border-purple-500 rounded-lg flex items-center justify-center">
          <span className="text-purple-300 font-medium">Game Preview</span>
        </div>
      )
    case 'form-field':
      return (
        <div className="w-full h-full flex flex-col justify-center">
          <label className="text-xs text-gray-400 mb-1">{props.label as string}</label>
          <div className="w-full h-8 border border-gray-600 rounded bg-gray-800" />
        </div>
      )
    case 'spacer':
      return <div className="w-full h-full" />
    default:
      return <div className="w-full h-full border border-gray-500" />
  }
}

function ResizeHandle({ position, onResize }: { position: string; onResize: (e: React.MouseEvent, dx: number, dy: number) => void }) {
  const handleRef = useRef<HTMLDivElement>(null)
  
  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
    const startX = e.clientX
    const startY = e.clientY
    
    const handleMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY
      const deltaX = position.includes('e') ? dx : -dx
      const deltaY = position.includes('s') ? dy : -dy
      onResize(e as unknown as React.MouseEvent, deltaX, deltaY)
    }
    
    const handleUp = () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleUp)
    }
    
    document.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseup', handleUp)
  }

  const positionStyles: Record<string, string> = {
    se: 'bottom-0 right-0 cursor-se-resize -translate-x-1 translate-y-1',
    sw: 'bottom-0 left-0 cursor-sw-resize translate-x-1 translate-y-1',
    ne: 'top-0 right-0 cursor-ne-resize -translate-x-1 -translate-y-1',
    nw: 'top-0 left-0 cursor-nw-resize translate-x-1 -translate-y-1',
  }

  return (
    <div
      ref={handleRef}
      className={cn('absolute w-3 h-3 bg-blue-500 rounded-sm', positionStyles[position])}
      onMouseDown={handleMouseDown}
    />
  )
}
