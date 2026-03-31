import { useEditorStore } from '@/store/editorStore'
import type { ElementType, StepType } from '@gamifyos/types'
import { cn } from '@gamifyos/ui'

const ELEMENT_TYPES: { type: ElementType; label: string; icon: string }[] = [
  { type: 'headline', label: 'Headline', icon: 'T' },
  { type: 'subheadline', label: 'Subheadline', icon: 'S' },
  { type: 'image', label: 'Image', icon: '🖼' },
  { type: 'button', label: 'Button', icon: 'B' },
  { type: 'form-field', label: 'Form Field', icon: '📝' },
  { type: 'spacer', label: 'Spacer', icon: '↕' },
]

const STEP_TYPES: { type: StepType; label: string; color: string; bgColor: string }[] = [
  { type: 'pre-game', label: 'Pre-Game', color: 'text-cyan-400', bgColor: 'bg-cyan-500/10 border-cyan-500/30' },
  { type: 'game', label: 'Game', color: 'text-purple-400', bgColor: 'bg-purple-500/10 border-purple-500/30' },
  { type: 'post-game', label: 'Post-Game', color: 'text-emerald-400', bgColor: 'bg-emerald-500/10 border-emerald-500/30' },
]

export default function LeftPanel() {
  const campaign = useEditorStore(s => s.campaign)
  const currentStepIndex = useEditorStore(s => s.currentStepIndex)
  const addElement = useEditorStore(s => s.addElement)
  const addStep = useEditorStore(s => s.addStep)
  const removeStep = useEditorStore(s => s.removeStep)
  const setCurrentStep = useEditorStore(s => s.setCurrentStep)

  const currentStep = campaign?.steps[currentStepIndex]

  if (!campaign) {
    return (
      <div className="w-72 bg-gradient-to-b from-slate-800 to-slate-900 border-r border-slate-700/50 flex items-center justify-center">
        <p className="text-slate-500 text-sm">Loading...</p>
      </div>
    )
  }

  return (
    <div className="w-72 bg-gradient-to-b from-slate-800 to-slate-900 border-r border-slate-700/50 flex flex-col">
      {/* Steps Section */}
      <div className="p-5 border-b border-slate-700/50">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Campaign Steps</h2>
        </div>
        
        <div className="space-y-2">
          {campaign.steps.map((step, index) => {
            const stepInfo = STEP_TYPES.find(s => s.type === step.type)
            const isActive = currentStepIndex === index
            
            return (
              <div key={step.id} className="group relative">
                <button
                  onClick={() => setCurrentStep(index)}
                  className={cn(
                    'w-full px-4 py-3 text-sm font-medium rounded-xl border transition-all duration-200 text-left',
                    'flex items-center gap-3',
                    isActive
                      ? 'bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-500/10'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
                  )}
                >
                  <span className={cn(
                    'w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold',
                    isActive ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-400'
                  )}>
                    {index + 1}
                  </span>
                  <span className={stepInfo?.color}>{stepInfo?.label}</span>
                  {step.elements.length > 0 && (
                    <span className="ml-auto text-xs text-slate-500">{step.elements.length} elements</span>
                  )}
                </button>
                
                {campaign.steps.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeStep(index)
                    }}
                    className="absolute -right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-red-500/80 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-red-600"
                    title="Remove step"
                  >
                    ×
                  </button>
                )}
              </div>
            )
          })}
        </div>
        
        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <p className="text-xs text-slate-500 mb-3 font-medium">Add New Step</p>
          <div className="grid grid-cols-3 gap-2">
            {STEP_TYPES.map(({ type, label, color, bgColor }) => (
              <button
                key={type}
                onClick={() => addStep(type)}
                className={cn(
                  'px-2 py-2 text-xs font-medium rounded-lg border transition-all duration-200',
                  'flex flex-col items-center gap-1',
                  bgColor,
                  color,
                  'hover:scale-105 active:scale-95'
                )}
                title={`Add ${label} step`}
              >
                <span className="text-base">+</span>
                <span>{label.split('-')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Elements Section */}
      <div className="p-5 flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Elements</h2>
            <p className="text-xs text-slate-500">
              Adding to: <span className={STEP_TYPES.find(s => s.type === currentStep?.type)?.color}>
                {STEP_TYPES.find(s => s.type === currentStep?.type)?.label}
              </span>
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {ELEMENT_TYPES.map(({ type, label, icon }) => (
            <button
              key={type}
              onClick={() => addElement(type)}
              className={cn(
                'flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200',
                'bg-slate-800/80 border border-slate-700/50',
                'hover:bg-slate-700 hover:border-slate-600 hover:shadow-lg hover:shadow-black/20',
                'active:scale-95'
              )}
            >
              <span className="text-3xl mb-2">{icon}</span>
              <span className="text-xs font-medium text-slate-300">{label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50 bg-slate-900/50">
        <p className="text-xs text-slate-600 text-center">
          Click an element to add it to canvas
        </p>
      </div>
    </div>
  )
}
