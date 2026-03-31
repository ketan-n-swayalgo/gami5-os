import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/editorStore'
import { CampaignCanvasSchema, type CampaignCanvas } from '@gamifyos/types'
import api from '@/lib/api'
import { cn } from '@gamifyos/ui'

export default function TopToolbar() {
  const navigate = useNavigate()
  const { campaign, isDirty, setDirty, undo, redo, history, historyIndex, importCampaign } = useEditorStore()
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const saveCampaign = useCallback(async () => {
    if (!campaign?.id) return
    setSaving(true)
    try {
      await api.patch(`/campaigns/${campaign.id}`, { canvas: campaign })
      setDirty(false)
      showToast('success', 'Saved successfully!')
    } catch (err) {
      console.error('Save failed:', err)
      showToast('error', 'Failed to save')
    } finally {
      setSaving(false)
    }
  }, [campaign, setDirty, showToast])

  useEffect(() => {
    if (!isDirty || !campaign?.id) return
    
    const timeout = setTimeout(() => {
      saveCampaign()
    }, 30000)

    return () => clearTimeout(timeout)
  }, [isDirty, campaign?.id, saveCampaign])

  const handlePreview = () => {
    if (!campaign?.id) return
    window.open(`/c/${campaign.id}`, '_blank')
  }

  const handlePublish = async () => {
    if (!campaign?.id) return
    try {
      const res = await api.post(`/campaigns/${campaign.id}/publish`)
      showToast('success', 'Campaign published!')
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Failed to publish'
      showToast('error', message)
    }
  }

  const handleExportJSON = () => {
    if (!campaign) return
    const { id: _id, merchantId: _merchantId, createdAt: _createdAt, updatedAt: _updatedAt, ...exportData } = campaign
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${campaign.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_campaign.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('success', 'Campaign exported!')
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImportJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const json = JSON.parse(text)
      
      const errors: string[] = []
      
      if (!json.name || typeof json.name !== 'string') {
        errors.push('Missing "name"')
      }
      if (!json.gameId || typeof json.gameId !== 'string') {
        errors.push('Missing "gameId"')
      }
      if (!Array.isArray(json.steps) || json.steps.length === 0) {
        json.steps = [{
          id: 'imported-step-1',
          type: 'game',
          order: 0,
          elements: json.steps?.length === 0 ? [] : []
        }]
      }
      if (!json.gameConfig || typeof json.gameConfig !== 'object') {
        json.gameConfig = { visuals: {}, behavior: {} }
      }
      if (!json.behavior || typeof json.behavior !== 'object') {
        json.behavior = {
          rewardPool: [{ id: 'r1', label: 'Prize', value: 100, type: 'cash', probability: 0.1, remaining: 10, totalAllocated: 10 }],
          totalPlays: 100,
          playsPerUser: 1,
          startAt: new Date().toISOString(),
          endAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      }
      if (errors.length > 0) {
        showToast('error', `Missing: ${errors.join(', ')}. Auto-fixed some issues.`)
        return
      }

      const importedCampaign = {
        ...json,
        merchantId: campaign?.merchantId ?? json.merchantId ?? 'imported',
        status: json.status || 'draft',
      }

      if (campaign?.id) {
        (importedCampaign as Record<string, unknown>).id = campaign.id
      }
      
      importCampaign(importedCampaign as unknown as CampaignCanvas)
      showToast('success', 'Campaign imported! Save to apply changes.')
    } catch (err) {
      showToast('error', 'Failed to parse JSON file')
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const canUndo = historyIndex > 0
  const canRedo = historyIndex < history.length - 1

  return (
    <div className="h-16 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/50 flex items-center justify-between px-6 relative backdrop-blur-sm">
      {/* Left Section */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="hidden sm:inline">Dashboard</span>
        </button>
        
        <div className="w-px h-8 bg-slate-700/50" />
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-bold text-white">{campaign?.name || 'New Campaign'}</h1>
            <div className="flex items-center gap-2">
              {isDirty ? (
                <span className="text-xs text-amber-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Unsaved changes
                </span>
              ) : (
                <span className="text-xs text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  All changes saved
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Center Section - Undo/Redo */}
      <div className="flex items-center gap-1 bg-slate-800/50 rounded-xl p-1">
        <button
          onClick={undo}
          disabled={!canUndo}
          className={cn(
            'p-2 rounded-lg transition-all duration-200',
            canUndo
              ? 'text-slate-400 hover:text-white hover:bg-slate-700'
              : 'text-slate-600 cursor-not-allowed'
          )}
          title="Undo (Ctrl+Z)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className={cn(
            'p-2 rounded-lg transition-all duration-200',
            canRedo
              ? 'text-slate-400 hover:text-white hover:bg-slate-700'
              : 'text-slate-600 cursor-not-allowed'
          )}
          title="Redo (Ctrl+Shift+Z)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
          </svg>
        </button>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        <button
          onClick={handlePreview}
          disabled={!campaign?.id}
          className={cn(
            'px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 flex items-center gap-2',
            'border border-slate-600',
            'text-slate-300 hover:text-white hover:bg-slate-700/50',
            !campaign?.id && 'opacity-50 cursor-not-allowed'
          )}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span className="hidden sm:inline">Preview</span>
        </button>

        <button
          onClick={handleExportJSON}
          disabled={!campaign}
          className={cn(
            'px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 flex items-center gap-2',
            'border border-slate-600',
            'text-slate-300 hover:text-white hover:bg-slate-700/50',
            !campaign && 'opacity-50 cursor-not-allowed'
          )}
          title="Export campaign as JSON"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span className="hidden lg:inline">Export</span>
        </button>

        <button
          onClick={handleImportClick}
          className={cn(
            'px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 flex items-center gap-2',
            'border border-slate-600',
            'text-slate-300 hover:text-white hover:bg-slate-700/50'
          )}
          title="Import campaign from JSON"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <span className="hidden lg:inline">Import</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportJSON}
          className="hidden"
        />
        
        <button
          onClick={saveCampaign}
          disabled={!isDirty || saving || !campaign?.id}
          className={cn(
            'px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 flex items-center gap-2',
            'border border-blue-500/50',
            isDirty && !saving
              ? 'text-blue-400 hover:bg-blue-500/10 shadow-lg shadow-blue-500/10'
              : 'text-slate-500 border-slate-700',
            (!isDirty || saving || !campaign?.id) && 'opacity-50 cursor-not-allowed'
          )}
        >
          {saving ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Save
            </>
          )}
        </button>
        
        <button
          onClick={handlePublish}
          disabled={!campaign?.id}
          className={cn(
            'px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2',
            'bg-gradient-to-r from-purple-600 to-pink-600 text-white',
            'hover:shadow-lg hover:shadow-purple-500/25 hover:scale-105 active:scale-95',
            !campaign?.id && 'opacity-50 cursor-not-allowed'
          )}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Publish
        </button>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={cn(
            'absolute top-full mt-3 right-6 px-5 py-3 rounded-xl text-sm font-medium shadow-xl flex items-center gap-2 animate-slide-down',
            toast.type === 'success' 
              ? 'bg-emerald-500/95 text-white border border-emerald-400/30' 
              : 'bg-red-500/95 text-white border border-red-400/30'
          )}
        >
          {toast.type === 'success' ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  )
}
