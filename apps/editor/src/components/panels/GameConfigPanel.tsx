import { useState } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { ConfigSection } from '@gamifyos/game-sdk'
import { cn } from '@gamifyos/ui'

interface Props {
  configSchema: { sections: ConfigSection[] }
  gameId: string
}

export default function GameConfigPanel({ configSchema }: Props) {
  const { campaign } = useEditorStore()
  const [expandedSections, setExpandedSections] = useState<string[]>([configSchema.sections[0]?.id || ''])

  const visuals = campaign?.gameConfig?.visuals || {}

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    )
  }

  const updateVisuals = (key: string, value: unknown) => {
    if (!campaign) return
    useEditorStore.setState({
      campaign: {
        ...campaign,
        gameConfig: {
          ...campaign.gameConfig,
          visuals: { ...campaign.gameConfig.visuals, [key]: value },
        },
      },
      isDirty: true,
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <span className="text-lg">🎮</span>
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">Game Configuration</h3>
          <p className="text-xs text-slate-500">Customize game appearance</p>
        </div>
      </div>
      
      {configSchema.sections.map((section) => (
        <div key={section.id} className="border border-slate-700/50 rounded-xl overflow-hidden bg-slate-800/30">
          <button
            onClick={() => toggleSection(section.id)}
            className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold text-slate-200 hover:bg-slate-700/30 transition-colors"
          >
            <span>{section.label}</span>
            <span className={cn(
              'w-5 h-5 flex items-center justify-center text-xs transition-transform duration-200',
              expandedSections.includes(section.id) ? 'rotate-180' : ''
            )}>
              ▼
            </span>
          </button>
          
          {expandedSections.includes(section.id) && (
            <div className="p-4 space-y-4 border-t border-slate-700/30">
              {section.fields.map((field) => (
                <FieldRenderer
                  key={field.key}
                  field={field as Record<string, unknown>}
                  value={visuals[field.key]}
                  onChange={(value) => updateVisuals(field.key, value)}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function FieldRenderer({ field, value, onChange }: { field: Record<string, unknown>; value: unknown; onChange: (v: unknown) => void }) {
  const fieldType = field.type as string
  const defaultVal = field.default as string | number | undefined

  switch (fieldType) {
    case 'color':
      return (
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">{field.label as string}</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={(value as string) || defaultVal || '#000000'}
              onChange={(e) => onChange(e.target.value)}
              className="w-10 h-10 rounded-xl cursor-pointer border border-slate-600"
            />
            <input
              type="text"
              value={(value as string) || defaultVal || ''}
              onChange={(e) => onChange(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>
        </div>
      )

    case 'text':
      return (
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">{field.label as string}</label>
          <input
            type="text"
            value={(value as string) || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          />
        </div>
      )

    case 'number':
      return (
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">{field.label as string}</label>
          <input
            type="number"
            value={(value as number) ?? defaultVal ?? 0}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          />
        </div>
      )

    case 'select':
      const options = field.options as Array<{ label: string; value: string }> | undefined
      return (
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-400">{field.label as string}</label>
          <select
            value={(value as string) || defaultVal || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700/50 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          >
            {options?.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )

    case 'toggle':
      return (
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-400">{field.label as string}</label>
          <button
            onClick={() => onChange(!(value as boolean))}
            className={cn(
              'w-12 h-7 rounded-full transition-all duration-200 relative',
              Boolean(value) ? 'bg-purple-600' : 'bg-slate-600'
            )}
          >
            <div className={cn(
              'w-5 h-5 rounded-full bg-white absolute top-1 transition-all duration-200 shadow-md',
              Boolean(value) ? 'translate-x-6' : 'translate-x-1'
            )} />
          </button>
        </div>
      )

    default:
      return null
  }
}
