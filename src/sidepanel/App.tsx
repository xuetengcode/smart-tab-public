import { useEffect, useState } from 'react'
import { useStorage } from './hooks/useStorage'
import { SearchBar } from './components/SearchBar'
import { GroupList } from './components/GroupList'
import { SessionList } from './components/SessionList'
import { ModeToggle } from './components/ModeToggle'
import { SettingsPanel } from './components/SettingsPanel'
import { updateSettings, pinGroup, unpinGroup, setSessionState, renameGroup, setManualOverride } from '../lib/storage'
import type { TabInfo } from '../types'

export function App() {
  const { session, sync } = useStorage()
  const [query, setQuery] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [storageError, setStorageError] = useState<string | undefined>()
  const [mode, setMode] = useState<'groups' | 'graph'>('groups')
  const [sortMode, setSortMode] = useState<'active' | 'chronological'>('active')

  useEffect(() => {
    if (sync.settings.theme === 'system') {
      document.documentElement.removeAttribute('data-theme')
    } else {
      document.documentElement.dataset.theme = sync.settings.theme
    }
  }, [sync.settings.theme])

  async function handleUpdateSettings(patch: Parameters<typeof updateSettings>[0]) {
    try {
      await updateSettings(patch)
      setStorageError(undefined)
    } catch (e) {
      if (e instanceof Error && e.message.includes('QUOTA_BYTES')) {
        setStorageError('Storage full. Remove some keyword rules to free space.')
      }
    }
  }

  const tabs: TabInfo[] = session.tabs

  async function handleRename(groupId: string, name: string) {
    const groups = { ...session.groups }
    if (groups[groupId]) {
      groups[groupId] = { ...groups[groupId], name }
      await setSessionState({ groups })
    }
    await renameGroup(groupId, name)
  }

  async function handleMerge(sourceGroupId: string, targetGroupId: string) {
    const groups = { ...session.groups }
    const source = groups[sourceGroupId]
    const target = groups[targetGroupId]
    if (!source || !target) return
    groups[targetGroupId] = { ...target, tabIds: [...target.tabIds, ...source.tabIds] }
    delete groups[sourceGroupId]
    const tabGroupMap = { ...session.tabGroupMap }
    for (const tabId of source.tabIds) tabGroupMap[tabId] = targetGroupId
    await setSessionState({ groups, tabGroupMap })
    await Promise.all(source.tabIds.map(tabId => setManualOverride(tabId, targetGroupId)))
  }

  return (
    <div className="app-shell">
      <div className="header-bar">
        <SearchBar query={query} onChange={setQuery} />
        <ModeToggle
          options={[{ value: 'groups', label: 'Groups' }, { value: 'graph', label: 'Graph' }]}
          selected={mode}
          onSelect={(value) => setMode(value as 'groups' | 'graph')}
          ariaLabel="View mode"
        />
        <button
          onClick={() => setShowSettings(s => !s)}
          className="header-gear-button"
          title={showSettings ? 'Back' : 'Settings'}
          aria-label={showSettings ? 'Back' : 'Settings'}
        >
          {showSettings ? '←' : '⚙'}
        </button>
      </div>
      {showSettings ? (
        <SettingsPanel
          settings={sync.settings}
          storageError={storageError}
          onUpdate={handleUpdateSettings}
        />
      ) : mode === 'graph' ? (
        <>
          <div className="sort-toggle-row">
            <ModeToggle
              options={[{ value: 'active', label: 'Active' }, { value: 'chronological', label: 'Chronological' }]}
              selected={sortMode}
              onSelect={(value) => setSortMode(value as 'active' | 'chronological')}
              ariaLabel="Sort order"
            />
          </div>
          <SessionList sessions={session.sessions} query={query} sortMode={sortMode} />
        </>
      ) : (
        <GroupList
          groups={session.groups}
          tabs={tabs}
          query={query}
          onRename={handleRename}
          onMerge={handleMerge}
          onPin={(groupId, name) => pinGroup(groupId, name)}
          onUnpin={(groupId) => unpinGroup(groupId)}
        />
      )}
    </div>
  )
}
