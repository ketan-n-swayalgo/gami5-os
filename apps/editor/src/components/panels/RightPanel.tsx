import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement as CanvasElementType } from '@gamifyos/types'
import { cn } from '@gamifyos/ui'

export default function RightPanel() {
  const { campaign, selectedElementId, updateElement } = useEditorStore()

  if (!campaign) {
    return (
      <div className="w-72 bg-gray-900 border-l border-gray-800 flex items-center justify-center">
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    )
  }

  const selectedElement = campaign.steps[0]?.elements.find((el: CanvasElementType) => el.id === selectedElementId)

  if (!selectedElement) {
    return (
      <div className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Properties</h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-gray-500 text-sm text-center">
            Select an element to edit its properties
          </p>
        </div>
      </div>
    )
  }

  const props = selectedElement.props as Record<string, unknown>

  return (
    <div className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">
          {selectedElement.type.replace('-', ' ')}
        </h2>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        <PropertySection title="Position & Size">
          <PropertyRow label="X">
            <input
              type="number"
              value={Math.round(selectedElement.x)}
              onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
              className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
            />
          </PropertyRow>
          <PropertyRow label="Y">
            <input
              type="number"
              value={Math.round(selectedElement.y)}
              onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
              className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
            />
          </PropertyRow>
          <PropertyRow label="W">
            <input
              type="number"
              value={Math.round(selectedElement.w)}
              onChange={(e) => updateElement(selectedElement.id, { w: Number(e.target.value) })}
              className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
            />
          </PropertyRow>
          <PropertyRow label="H">
            <input
              type="number"
              value={Math.round(selectedElement.h)}
              onChange={(e) => updateElement(selectedElement.id, { h: Number(e.target.value) })}
              className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
            />
          </PropertyRow>
        </PropertySection>

        {selectedElement.type === 'headline' && (
          <PropertySection title="Text">
            <PropertyRow label="Text">
              <textarea
                value={props.text as string || ''}
                onChange={(e) => updateElement(selectedElement.id, { props: { ...props, text: e.target.value } as typeof props })}
                className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white resize-none"
                rows={2}
              />
            </PropertyRow>
            <PropertyRow label="Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={props.color as string || '#ffffff'}
                  onChange={(e) => updateElement(selectedElement.id, { props: { ...props, color: e.target.value } })}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={props.color as string || '#ffffff'}
                  onChange={(e) => updateElement(selectedElement.id, { props: { ...props, color: e.target.value } })}
                  className="flex-1 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
                />
              </div>
            </PropertyRow>
            <PropertyRow label="Size">
              <input
                type="number"
                value={props.fontSize as number || 28}
                onChange={(e) => updateElement(selectedElement.id, { props: { ...props, fontSize: Number(e.target.value) } })}
                className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
              />
            </PropertyRow>
            <PropertyRow label="Align">
              <select
                value={props.align as string || 'center'}
                onChange={(e) => updateElement(selectedElement.id, { props: { ...props, align: e.target.value } })}
                className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </PropertyRow>
          </PropertySection>
        )}

        {selectedElement.type === 'button' && (
          <PropertySection title="Button">
            <PropertyRow label="Label">
              <input
                type="text"
                value={props.label as string || ''}
                onChange={(e) => updateElement(selectedElement.id, { props: { ...props, label: e.target.value } })}
                className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
              />
            </PropertyRow>
            <PropertyRow label="Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={props.backgroundColor as string || '#7c3aed'}
                  onChange={(e) => updateElement(selectedElement.id, { props: { ...props, backgroundColor: e.target.value } })}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={props.backgroundColor as string || '#7c3aed'}
                  onChange={(e) => updateElement(selectedElement.id, { props: { ...props, backgroundColor: e.target.value } })}
                  className="flex-1 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
                />
              </div>
            </PropertyRow>
          </PropertySection>
        )}

        {selectedElement.type === 'image' && (
          <PropertySection title="Image">
            <PropertyRow label="URL">
              <input
                type="text"
                value={props.src as string || ''}
                onChange={(e) => updateElement(selectedElement.id, { props: { ...props, src: e.target.value } })}
                placeholder="https://..."
                className="w-full px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-white"
              />
            </PropertyRow>
          </PropertySection>
        )}

        <button
          onClick={() => {
            useEditorStore.getState().removeElement(selectedElement.id)
          }}
          disabled={selectedElement.locked}
          className={cn(
            'w-full py-2 rounded text-sm font-medium transition-colors',
            selectedElement.locked
              ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
              : 'bg-red-600 hover:bg-red-700 text-white'
          )}
        >
          {selectedElement.locked ? 'Locked' : 'Delete Element'}
        </button>
      </div>
    </div>
  )
}

function PropertySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function PropertyRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <label className="w-16 text-xs text-gray-400 flex-shrink-0">{label}</label>
      <div className="flex-1">{children}</div>
    </div>
  )
}
