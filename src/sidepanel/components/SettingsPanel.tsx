import { useState } from 'react'
import type { Settings } from '../../types'

interface Props {
  settings: Settings
  storageError?: string
  onUpdate: (patch: Partial<Settings>) => void
}

export function SettingsPanel({ settings, storageError, onUpdate }: Props) {
  const [newKeyword, setNewKeyword] = useState('')
  const [newGroup, setNewGroup] = useState('')

  function addKeyword() {
    if (!newKeyword.trim() || !newGroup.trim()) return
    onUpdate({ keywordMap: { ...settings.keywordMap, [newKeyword.trim().toLowerCase()]: newGroup.trim() } })
    setNewKeyword('')
    setNewGroup('')
  }

  function removeKeyword(keyword: string) {
    const updated = { ...settings.keywordMap }
    delete updated[keyword]
    onUpdate({ keywordMap: updated })
  }

  return (
    <div className="settings-panel">
      <div className="settings-title">Settings</div>
      {storageError && (
        <div className="settings-warning">⚠️ {storageError}</div>
      )}

      <div className="settings-card">
        <div className="settings-theme-label">Theme</div>
        <div className="theme-toggle" role="radiogroup" aria-label="Theme">
          <button
            type="button"
            className={`theme-toggle-option${settings.theme === 'system' ? ' is-selected' : ''}`}
            aria-pressed={settings.theme === 'system'}
            onClick={() => onUpdate({ theme: 'system' })}
          >
            System
          </button>
          <button
            type="button"
            className={`theme-toggle-option${settings.theme === 'light' ? ' is-selected' : ''}`}
            aria-pressed={settings.theme === 'light'}
            onClick={() => onUpdate({ theme: 'light' })}
          >
            Light
          </button>
          <button
            type="button"
            className={`theme-toggle-option${settings.theme === 'dark' ? ' is-selected' : ''}`}
            aria-pressed={settings.theme === 'dark'}
            onClick={() => onUpdate({ theme: 'dark' })}
          >
            Dark
          </button>
        </div>

        <label className="settings-row">
          <span>Sync with Chrome tab groups</span>
          <span className="switch">
            <input type="checkbox" aria-label="Sync with Chrome tab groups"
              checked={settings.nativeSync}
              onChange={(e) => onUpdate({ nativeSync: e.target.checked })} />
          </span>
        </label>

        <label className="settings-row">
          <span>Auto-grouping</span>
          <span className="switch">
            <input type="checkbox" aria-label="Auto-grouping"
              checked={settings.autoGroup}
              onChange={(e) => onUpdate({ autoGroup: e.target.checked })} />
          </span>
        </label>
      </div>

      <div className="settings-section-label">KEYWORD → GROUP MAP</div>

      <div className="settings-card">
        {Object.entries(settings.keywordMap).map(([keyword, group]) => (
          <div key={keyword} className="settings-kv-row">
            <span className="settings-kv-key">{keyword}</span>
            <span className="settings-kv-arrow">→</span>
            <span className="settings-kv-value">{group}</span>
            <button onClick={() => removeKeyword(keyword)} className="settings-kv-remove">✕</button>
          </div>
        ))}

        <div className="settings-add-row">
          <input placeholder="keyword" value={newKeyword} onChange={(e) => setNewKeyword(e.target.value)} className="settings-add-input" />
          <input placeholder="Group Name" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} className="settings-add-input" />
          <button onClick={addKeyword} className="settings-add-button">Add</button>
        </div>
      </div>
    </div>
  )
}
