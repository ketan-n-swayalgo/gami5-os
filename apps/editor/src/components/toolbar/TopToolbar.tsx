import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/editorStore'
import api from '@/lib/api'

export default function TopToolbar() {
  const navigate = useNavigate()
  const { campaign, isDirty, setDirty, undo, redo, history, historyIndex } = useEditorStore()
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSave = async () => {
    if (!campaign?.id) return
    setSaving(true)
    try {
      await api.patch(`/campaigns/${campaign.id}`, { canvas: campaign })
      setDirty(false)
      setMessage({ type: 'success', text: 'Saved!' })
      setTimeout(() => setMessage(null), 2000)
    } catch {
      setMessage({ type: 'error', text: 'Save failed' })
      setTimeout(() => setMessage(null), 2000)
    } finally {
      setSaving(false)
    }
  }

  const handlePreview = () => {
    if (!campaign?.id) return
    window.open(`/c/${campaign.id}`, '_blank')
  }

  return (
    <div className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="text-gray-400 hover:text-white transition-colors"
        >
          ← Back
        </button>
        <div>
          <h1 className="text-white font-semibold">{campaign?.name || 'Campaign Editor'}</h1>
          {isDirty && <span className="text-xs text-yellow-500">Unsaved changes</span>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={undo}
          disabled={historyIndex <= 0}
          className="px-3 py-1.5 text-sm text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ↶ Undo
        </button>
        <button
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
          className="px-3 py-1.5 text-sm text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Redo ↷
        </button>
        
        <div className="w-px h-6 bg-gray-700 mx-2" />
        
        <button
          onClick={handleSave}
          disabled={!isDirty || saving || !campaign?.id}
          className="px-4 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded font-medium transition-colors"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        
        <button
          onClick={handlePreview}
          disabled={!campaign?.id}
          className="px-4 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white rounded transition-colors"
        >
          Preview
        </button>

        {message && (
          <span className={`text-sm ${message.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
            {message.text}
          </span>
        )}
      </div>
    </div>
  )
}
