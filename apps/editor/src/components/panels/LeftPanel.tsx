import { useEditorStore } from '@/store/editorStore'
import type { ElementType } from '@gamifyos/types'

const ELEMENT_TYPES: { type: ElementType; label: string; icon: string }[] = [
  { type: 'headline', label: 'Headline', icon: 'T' },
  { type: 'subheadline', label: 'Subheadline', icon: 'S' },
  { type: 'image', label: 'Image', icon: '🖼' },
  { type: 'button', label: 'Button', icon: 'B' },
  { type: 'form-field', label: 'Form Field', icon: '📝' },
  { type: 'spacer', label: 'Spacer', icon: '↕' },
]

export default function LeftPanel() {
  const { addElement } = useEditorStore()

  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Elements</h2>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-2 gap-2">
          {ELEMENT_TYPES.map(({ type, label, icon }) => (
            <button
              key={type}
              onClick={() => addElement(type)}
              className="flex flex-col items-center justify-center p-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-600 rounded-lg transition-colors"
            >
              <span className="text-2xl mb-1">{icon}</span>
              <span className="text-xs text-gray-400">{label}</span>
            </button>
          ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-gray-800">
        <p className="text-xs text-gray-500 text-center">
          Click to add elements to canvas
        </p>
      </div>
    </div>
  )
}
