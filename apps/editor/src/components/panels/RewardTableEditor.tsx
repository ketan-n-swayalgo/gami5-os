import { useEditorStore } from '@/store/editorStore'
import type { RewardTier } from '@gamifyos/types'
import { nanoid } from 'nanoid'
import { cn } from '@gamifyos/ui'

const REWARD_TYPES = ['cash', 'coupon', 'points', 'gift', 'custom', 'none'] as const

export default function RewardTableEditor() {
  const { campaign } = useEditorStore()

  const rewardPool: RewardTier[] = campaign?.behavior?.rewardPool || []

  const totalProbability = rewardPool.reduce((sum, r) => sum + r.probability, 0)
  const hasWarning = totalProbability > 1 || totalProbability < 0.9

  const addReward = () => {
    const newReward: RewardTier = {
      id: nanoid(),
      label: 'New Reward',
      value: 100,
      type: 'cash',
      probability: 0.1,
      remaining: 100,
      totalAllocated: 100,
    }
    useEditorStore.setState({
      campaign: campaign ? {
        ...campaign,
        behavior: {
          ...campaign.behavior,
          rewardPool: [...rewardPool, newReward],
        },
      } : null,
      isDirty: true,
    })
  }

  const updateReward = (id: string, updates: Partial<RewardTier>) => {
    useEditorStore.setState({
      campaign: campaign ? {
        ...campaign,
        behavior: {
          ...campaign.behavior,
          rewardPool: rewardPool.map(r => r.id === id ? { ...r, ...updates } : r),
        },
      } : null,
      isDirty: true,
    })
  }

  const removeReward = (id: string) => {
    useEditorStore.setState({
      campaign: campaign ? {
        ...campaign,
        behavior: {
          ...campaign.behavior,
          rewardPool: rewardPool.filter(r => r.id !== id),
        },
      } : null,
      isDirty: true,
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
            <span className="text-lg">🎁</span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Reward Pool</h3>
            <p className="text-xs text-slate-500">{rewardPool.length} reward tiers</p>
          </div>
        </div>
        {hasWarning && (
          <span className={cn(
            'text-xs px-2.5 py-1 rounded-full font-medium',
            totalProbability > 1 
              ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
          )}>
            {totalProbability > 1 
              ? `Over ${(totalProbability * 100).toFixed(0)}%` 
              : `Only ${(totalProbability * 100).toFixed(0)}% total`}
          </span>
        )}
      </div>

      <div className="space-y-3">
        {rewardPool.map((reward, index) => (
          <div key={reward.id} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-400 text-xs font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <span className="text-sm font-semibold text-slate-200">{reward.label || 'Untitled Reward'}</span>
              </div>
              <button
                onClick={() => removeReward(reward.id)}
                className="w-7 h-7 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium">Label</label>
                <input
                  type="text"
                  value={reward.label}
                  onChange={(e) => updateReward(reward.id, { label: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  placeholder="₹500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium">Value</label>
                <input
                  type="number"
                  value={reward.value as number}
                  onChange={(e) => updateReward(reward.id, { value: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium">Type</label>
                <select
                  value={reward.type}
                  onChange={(e) => updateReward(reward.id, { type: e.target.value as RewardTier['type'] })}
                  className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  {REWARD_TYPES.map(t => (
                    <option key={t} value={t} className="capitalize">{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium">Probability</label>
                <input
                  type="number"
                  value={reward.probability}
                  onChange={(e) => updateReward(reward.id, { probability: Number(e.target.value) })}
                  min={0}
                  max={1}
                  step={0.01}
                  className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium">Remaining</label>
                <input
                  type="number"
                  value={reward.remaining}
                  onChange={(e) => updateReward(reward.id, { remaining: Number(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 font-medium">Total Allocated</label>
                <input
                  type="number"
                  value={reward.totalAllocated}
                  onChange={(e) => updateReward(reward.id, { totalAllocated: Number(e.target.value) })}
                  min={0}
                  className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
            </div>

            {/* Probability Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Win Chance</span>
                <span className="text-purple-400 font-medium">{(reward.probability * 100).toFixed(1)}%</span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(reward.probability * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={addReward}
        className="w-full py-3 border-2 border-dashed border-slate-700 hover:border-purple-500/50 rounded-xl text-sm text-slate-400 hover:text-purple-400 transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Add Reward Tier
      </button>

      {/* Campaign Limits */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs">📊</div>
          <h4 className="text-sm font-semibold text-slate-200">Campaign Limits</h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-500 font-medium">Total Plays</label>
            <input
              type="number"
              value={campaign?.behavior?.totalPlays || 100}
              onChange={(e) => {
                if (!campaign) return
                useEditorStore.setState({
                  campaign: {
                    ...campaign,
                    behavior: {
                      ...campaign.behavior,
                      totalPlays: Number(e.target.value),
                    },
                  },
                  isDirty: true,
                })
              }}
              min={1}
              className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-500 font-medium">Per User</label>
            <input
              type="number"
              value={campaign?.behavior?.playsPerUser || 1}
              onChange={(e) => {
                if (!campaign) return
                useEditorStore.setState({
                  campaign: {
                    ...campaign,
                    behavior: {
                      ...campaign.behavior,
                      playsPerUser: Number(e.target.value),
                    },
                  },
                  isDirty: true,
                })
              }}
              min={1}
              className="w-full px-3 py-2 bg-slate-900/80 border border-slate-700/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
