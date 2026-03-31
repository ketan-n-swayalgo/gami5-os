import { useState, useCallback } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement as CanvasElementType } from '@gamifyos/types'
import { cn } from '@gamifyos/ui'
import GameConfigPanel from './GameConfigPanel'
import RewardTableEditor from './RewardTableEditor'

const spinWheelConfigSchema = {
  sections: [
    {
      id: 'appearance',
      label: 'Appearance',
      fields: [
        { type: 'color' as const, key: 'rimColor', label: 'Rim Color', default: '#7c3aed' },
        { type: 'number' as const, key: 'rimThickness', label: 'Rim Thickness', default: 12, min: 4, max: 32 },
      ],
    },
    {
      id: 'animation',
      label: 'Animation',
      fields: [
        { type: 'number' as const, key: 'spinDuration', label: 'Spin Duration (ms)', default: 4000, min: 2000, max: 8000, step: 500 },
      ],
    },
  ],
}

type Tab = 'properties' | 'game' | 'rewards'

export default function RightPanel() {
  const campaign = useEditorStore(s => s.campaign)
  const currentStepIndex = useEditorStore(s => s.currentStepIndex)
  const selectedElementId = useEditorStore(s => s.selectedElementId)
  const updateElement = useEditorStore(s => s.updateElement)
  const updateCanvasConfig = useEditorStore(s => s.updateCanvasConfig)
  const [activeTab, setActiveTab] = useState<Tab>('properties')

  const isCanvasSelected = selectedElementId === '__canvas__'

  if (!campaign) {
    return (
      <div className="w-80 bg-gradient-to-b from-slate-800 to-slate-900 border-l border-slate-700/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-slate-700/50 flex items-center justify-center">
            <svg className="w-5 h-5 text-slate-500 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <p className="text-slate-500 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  const currentStep = campaign.steps[currentStepIndex]
  const selectedElement = currentStep?.elements.find((el: CanvasElementType) => el.id === selectedElementId)

  const tabs = [
    { id: 'properties' as const, label: 'Properties', icon: '⚙️' },
    { id: 'game' as const, label: 'Game', icon: '🎮' },
    { id: 'rewards' as const, label: 'Rewards', icon: '🎁' },
  ]

  return (
    <div className="w-80 bg-gradient-to-b from-slate-800 to-slate-900 border-l border-slate-700/50 flex flex-col">
      {/* Tab Header */}
      <div className="flex border-b border-slate-700/50 p-1 bg-slate-900/50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5',
              activeTab === tab.id
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            )}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        {activeTab === 'properties' && (
          isCanvasSelected ? (
            <CanvasPropertiesPanel updateCanvasConfig={updateCanvasConfig} campaign={campaign} />
          ) : (
            <ElementPropertiesPanel selectedElement={selectedElement} updateElement={updateElement} />
          )
        )}
        {activeTab === 'game' && (
          <GameConfigPanel configSchema={spinWheelConfigSchema} gameId={campaign.gameId} />
        )}
        {activeTab === 'rewards' && (
          <RewardTableEditor />
        )}
      </div>
    </div>
  )
}

function CanvasPropertiesPanel({ 
  updateCanvasConfig, 
  campaign 
}: { 
  updateCanvasConfig: (updates: { backgroundColor?: string }) => void
  campaign: NonNullable<ReturnType<typeof useEditorStore.getState>['campaign']>
}) {
  const bgColor = campaign.canvasConfig?.backgroundColor || '#1e293b'

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Canvas</span>
        <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-semibold">
          Background
        </span>
      </div>

      <PropertySection title="Background">
        <div>
          <label className="text-xs text-slate-500 mb-1.5 block">Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => updateCanvasConfig({ backgroundColor: e.target.value })}
              className="w-10 h-10 rounded-xl cursor-pointer border border-slate-700"
            />
            <input
              type="text"
              value={bgColor}
              onChange={(e) => updateCanvasConfig({ backgroundColor: e.target.value })}
              className="flex-1 px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>
        </div>
      </PropertySection>

      <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
        <p className="text-xs text-slate-500 text-center">
          Click anywhere on canvas to deselect
        </p>
      </div>
    </div>
  )
}

function ElementPropertiesPanel({ 
  selectedElement, 
  updateElement 
}: { 
  selectedElement: CanvasElementType | undefined
  updateElement: (id: string, updates: { x?: number; y?: number; w?: number; h?: number; props?: Record<string, unknown> }) => void
}) {
  const removeElement = useEditorStore(s => s.removeElement)
  const elementProps = selectedElement?.props as Record<string, unknown>

  const updateProp = useCallback((key: string, value: unknown) => {
    if (!selectedElement) return
    updateElement(selectedElement.id, { 
      props: { ...elementProps, [key]: value } 
    })
  }, [selectedElement, elementProps, updateElement])

  if (!selectedElement) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
        </div>
        <p className="text-slate-500 text-sm font-medium">Select an element</p>
        <p className="text-slate-600 text-xs mt-1">Click on canvas or element</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Element Type Badge */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Element</span>
        <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-semibold capitalize">
          {selectedElement.type.replace('-', ' ')}
        </span>
      </div>

      <PropertySection title="Position & Size">
        <div className="grid grid-cols-2 gap-2">
          <PropertyInput 
            label="X" 
            value={selectedElement.x} 
            onChange={(v) => updateElement(selectedElement.id, { x: v })} 
          />
          <PropertyInput 
            label="Y" 
            value={selectedElement.y} 
            onChange={(v) => updateElement(selectedElement.id, { y: v })} 
          />
          <PropertyInput 
            label="W" 
            value={selectedElement.w} 
            onChange={(v) => updateElement(selectedElement.id, { w: v })} 
          />
          <PropertyInput 
            label="H" 
            value={selectedElement.h} 
            onChange={(v) => updateElement(selectedElement.id, { h: v })} 
          />
        </div>
      </PropertySection>

      {(selectedElement.type === 'headline' || selectedElement.type === 'subheadline') && (
        <PropertySection title="Typography">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Text</label>
              <textarea
                value={(elementProps.text as string) || ''}
                onChange={(e) => updateProp('text', e.target.value)}
                className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500"
                rows={2}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={(elementProps.color as string) || '#ffffff'}
                  onChange={(e) => updateProp('color', e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-700"
                />
                <input
                  type="text"
                  value={(elementProps.color as string) || '#ffffff'}
                  onChange={(e) => updateProp('color', e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-500 mb-1.5 block">Size</label>
                <input
                  type="number"
                  value={(elementProps.fontSize as number) || 28}
                  onChange={(e) => updateProp('fontSize', Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1.5 block">Align</label>
                <select
                  value={(elementProps.align as string) || 'center'}
                  onChange={(e) => updateProp('align', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>
          </div>
        </PropertySection>
      )}

      {selectedElement.type === 'button' && (
        <PropertySection title="Button Style">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Label</label>
              <input
                type="text"
                value={(elementProps.label as string) || ''}
                onChange={(e) => updateProp('label', e.target.value)}
                className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Background</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={(elementProps.backgroundColor as string) || '#7c3aed'}
                  onChange={(e) => updateProp('backgroundColor', e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-700"
                />
                <input
                  type="text"
                  value={(elementProps.backgroundColor as string) || '#7c3aed'}
                  onChange={(e) => updateProp('backgroundColor', e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
            </div>
          </div>
        </PropertySection>
      )}

      {selectedElement.type === 'image' && (
        <PropertySection title="Image Source">
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">Image URL</label>
            <input
              type="text"
              value={(elementProps.src as string) || ''}
              onChange={(e) => updateProp('src', e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>
        </PropertySection>
      )}

      {/* Delete Button */}
      <button
        onClick={() => removeElement(selectedElement.id)}
        disabled={selectedElement.locked}
        className={cn(
          'w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2',
          selectedElement.locked
            ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
            : 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
        )}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        {selectedElement.locked ? 'Locked Element' : 'Delete Element'}
      </button>
    </div>
  )
}

function PropertySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</h3>
      <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30 space-y-2">
        {children}
      </div>
    </div>
  )
}

function PropertyInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="text-xs text-slate-500 mb-1 block">{label}</label>
      <input
        type="number"
        value={Math.round(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
      />
    </div>
  )
}
