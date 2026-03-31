import { useState, useRef, useCallback, useEffect, RefObject } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement as CanvasElementType } from '@gamifyos/types'

interface Props {
  element: CanvasElementType
  isSelected: boolean
  canvasRef: RefObject<HTMLDivElement | null>
}

export default function CanvasElement({ element, isSelected, canvasRef }: Props) {
  const { selectElement, moveElement, updateElement, removeElement } = useEditorStore()
  const [isDragging, setIsDragging] = useState(false)
  const elementRef = useRef<HTMLDivElement>(null)
  const dragStart = useRef<{ mouseX: number; mouseY: number; elemX: number; elemY: number } | null>(null)

  const getCanvasBounds = () => {
    if (!canvasRef.current) return { width: 390, height: 844 }
    return {
      width: canvasRef.current.offsetWidth,
      height: canvasRef.current.offsetHeight
    }
  }

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (element.locked) return
    e.preventDefault()
    e.stopPropagation()
    
    selectElement(element.id)
    setIsDragging(true)
    
    dragStart.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      elemX: element.x,
      elemY: element.y,
    }
    
    const onMouseMove = (me: MouseEvent) => {
      if (!dragStart.current) return
      
      const { width: canvasWidth, height: canvasHeight } = getCanvasBounds()
      const dx = me.clientX - dragStart.current.mouseX
      const dy = me.clientY - dragStart.current.mouseY
      
      const newX = Math.max(0, Math.min(canvasWidth - element.w, dragStart.current.elemX + dx))
      const newY = Math.max(0, Math.min(canvasHeight - element.h, dragStart.current.elemY + dy))
      
      moveElement(element.id, newX, newY)
    }
    
    const onMouseUp = () => {
      setIsDragging(false)
      dragStart.current = null
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
    
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }, [element.locked, element.id, element.x, element.y, element.w, element.h, selectElement, moveElement])

  useEffect(() => {
    if (!isSelected || element.locked) return
    
    const handleKey = (e: KeyboardEvent) => {
      const { width: canvasWidth, height: canvasHeight } = getCanvasBounds()
      const step = e.shiftKey ? 10 : 1
      switch (e.key) {
        case 'ArrowLeft': 
          e.preventDefault()
          moveElement(element.id, Math.max(0, element.x - step), element.y)
          break
        case 'ArrowRight': 
          e.preventDefault()
          moveElement(element.id, Math.min(canvasWidth - element.w, element.x + step), element.y)
          break
        case 'ArrowUp': 
          e.preventDefault()
          moveElement(element.id, element.x, Math.max(0, element.y - step))
          break
        case 'ArrowDown': 
          e.preventDefault()
          moveElement(element.id, element.x, Math.min(canvasHeight - element.h, element.y + step))
          break
        case 'Delete':
        case 'Backspace':
          e.preventDefault()
          removeElement(element.id)
          break
      }
    }
    
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isSelected, element.locked, element.id, element.x, element.y, element.w, element.h, moveElement, removeElement])

  const handleResize = useCallback((e: React.MouseEvent, dir: string) => {
    e.stopPropagation()
    e.preventDefault()
    
    const { width: canvasWidth, height: canvasHeight } = getCanvasBounds()
    const startX = e.clientX
    const startY = e.clientY
    const startW = element.w
    const startH = element.h
    const startElemX = element.x
    const startElemY = element.y
    
    const onMove = (me: MouseEvent) => {
      const dx = me.clientX - startX
      const dy = me.clientY - startY
      
      let newW = startW
      let newH = startH
      let newX = startElemX
      let newY = startElemY
      
      if (dir.includes('e')) newW = Math.max(20, Math.min(canvasWidth - startElemX, startW + dx))
      if (dir.includes('s')) newH = Math.max(20, Math.min(canvasHeight - startElemY, startH + dy))
      if (dir.includes('w')) {
        newW = Math.max(20, startW - dx)
        newX = Math.max(0, startElemX + startW - newW)
      }
      if (dir.includes('n')) {
        newH = Math.max(20, startH - dy)
        newY = Math.max(0, startElemY + startH - newH)
      }
      
      updateElement(element.id, { x: newX, y: newY, w: newW, h: newH })
    }
    
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [element.id, element.x, element.y, element.w, element.h, updateElement])

  const p = element.props as Record<string, unknown>

  return (
    <div
      ref={elementRef}
      className={`absolute ${isDragging ? 'cursor-grabbing' : 'cursor-move'} ${element.locked ? 'cursor-not-allowed' : ''} ${isSelected ? 'ring-2 ring-purple-500 ring-offset-1' : ''}`}
      style={{
        left: element.x,
        top: element.y,
        width: element.w,
        height: element.h,
        zIndex: isSelected ? 100 : 1,
      }}
      onMouseDown={handleMouseDown}
    >
      {renderElementContent(element.type, p)}
      
      {isSelected && !element.locked && (
        <>
          {(['nw', 'ne', 'sw', 'se'] as const).map(dir => (
            <div
              key={dir}
              className="absolute w-3 h-3 bg-white border-2 border-purple-500 rounded-sm cursor-pointer z-10"
              style={{
                top: dir.includes('n') ? -6 : undefined,
                bottom: dir.includes('s') ? -6 : undefined,
                left: dir.includes('w') ? -6 : undefined,
                right: dir.includes('e') ? -6 : undefined,
              }}
              onMouseDown={(e) => handleResize(e, dir)}
            />
          ))}
        </>
      )}
    </div>
  )
}

function renderElementContent(type: string, p: Record<string, unknown>) {
  switch (type) {
    case 'background':
      return <div className="w-full h-full" style={{ backgroundColor: (p.color as string) || '#0f0c29' }} />
    case 'headline':
      return (
        <div className="w-full h-full flex items-center justify-center text-center p-2 overflow-hidden"
          style={{
            color: p.color as string,
            fontSize: p.fontSize as number,
            fontWeight: p.fontWeight as string,
            fontFamily: p.fontFamily as string,
          }}
        >
          {p.text as string}
        </div>
      )
    case 'subheadline':
      return (
        <div className="w-full h-full flex items-center justify-center text-center p-2 overflow-hidden"
          style={{
            color: p.color as string,
            fontSize: p.fontSize as number,
          }}
        >
          {p.text as string}
        </div>
      )
    case 'button':
      return (
        <div className="w-full h-full flex items-center justify-center font-semibold"
          style={{
            color: p.color as string,
            backgroundColor: p.backgroundColor as string,
            fontSize: (p.fontSize as number) || 16,
            borderRadius: (p.borderRadius as number) || 8,
          }}
        >
          {p.label as string}
        </div>
      )
    case 'image':
      return p.src ? (
        <img src={p.src as string} alt={(p.alt as string) || ''} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full border-2 border-dashed border-slate-400 rounded flex items-center justify-center text-slate-500 text-xs">
          Image
        </div>
      )
    case 'game-slot':
      return (
        <div className="w-full h-full bg-purple-100 border-2 border-purple-400 rounded-lg flex items-center justify-center">
          <span className="text-purple-600 font-medium text-sm">Game</span>
        </div>
      )
    case 'form-field':
      return (
        <div className="w-full h-full p-1">
          <div className="text-xs text-slate-500 mb-0.5">{p.label as string}</div>
          <div className="w-full h-full border border-slate-300 rounded bg-white" />
        </div>
      )
    case 'spacer':
      return <div className="w-full h-full" />
    default:
      return <div className="w-full h-full border border-slate-400" />
  }
}
