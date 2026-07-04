import { useRef, useState } from 'react'
import type { Group, TabInfo } from '../../types'

interface Props {
  group: Group
  tabs: TabInfo[]
  collapsed: boolean
  allGroups: { id: string; name: string }[]
  onToggleCollapse: () => void
  onRename: (name: string) => void
  onMerge: (targetGroupId: string) => void
  onPin: () => void
  onUnpin: () => void
}

export function GroupRow({ group, collapsed, allGroups, onToggleCollapse, onRename, onMerge, onPin, onUnpin }: Props) {
  const [renaming, setRenaming] = useState(false)
  const [draft, setDraft] = useState(group.name)
  const cancelledRef = useRef(false)

  function submitRename() {
    if (cancelledRef.current) {
      cancelledRef.current = false
      return
    }
    if (draft.trim()) onRename(draft.trim())
    setRenaming(false)
  }

  function cancelRename() {
    cancelledRef.current = true
    setRenaming(false)
  }

  const otherGroups = allGroups.filter(g => g.id !== group.id)

  return (
    <div className="group-header">
      <button onClick={onToggleCollapse} aria-label={group.name} className="group-header-toggle">
        <span>{collapsed ? '▶' : '▼'}</span>
        {renaming ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') submitRename(); if (e.key === 'Escape') cancelRename() }}
            onBlur={submitRename}
            className="group-rename-input"
          />
        ) : (
          <span>{group.name}</span>
        )}
        <span className="group-count">{group.tabIds.length}</span>
        {group.pinned && <span title="Pinned" className="group-pin-indicator">📌</span>}
      </button>
      <button title="Rename group" onClick={() => { setDraft(group.name); setRenaming(true) }} className="group-icon-button">✏️</button>
      {otherGroups.length > 0 && (
        <select
          title="Merge into..."
          defaultValue=""
          onChange={(e) => { if (e.target.value) onMerge(e.target.value) }}
          className="group-merge-select"
        >
          <option value="" disabled>⇒ Merge</option>
          {otherGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      )}
      {group.pinned
        ? <button onClick={onUnpin} className="group-icon-button" title="Unpin">📍</button>
        : <button onClick={onPin} className="group-icon-button" title="Pin group">📌</button>
      }
    </div>
  )
}
