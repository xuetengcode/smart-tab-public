import { useState } from 'react'
import type { Group, TabInfo } from '../../types'
import { GroupRow } from './GroupRow'
import { TabRow } from './TabRow'

interface Props {
  groups: Record<string, Group>
  tabs: TabInfo[]
  query: string
  onRename: (groupId: string, name: string) => void
  onMerge: (sourceGroupId: string, targetGroupId: string) => void
  onPin: (groupId: string, name: string) => void
  onUnpin: (groupId: string) => void
}

function matchesQuery(tab: TabInfo, group: Group, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  return (
    tab.title.toLowerCase().includes(q) ||
    tab.url.toLowerCase().includes(q) ||
    group.name.toLowerCase().includes(q)
  )
}

export function GroupList({ groups, tabs, query, onRename, onMerge, onPin, onUnpin }: Props) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set())
  const tabById = Object.fromEntries(tabs.map(t => [t.id, t]))

  function toggleCollapse(groupId: string) {
    setCollapsedIds(prev => {
      const next = new Set(prev)
      next.has(groupId) ? next.delete(groupId) : next.add(groupId)
      return next
    })
  }

  const sortedGroups = Object.values(groups).sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return a.name.localeCompare(b.name)
  })

  if (sortedGroups.length === 0) {
    return <div className="group-list-empty">No tabs open.</div>
  }

  return (
    <div className="group-list">
      {sortedGroups.map(group => {
        const groupTabs = group.tabIds
          .map(id => tabById[id])
          .filter(Boolean)
          .filter(tab => matchesQuery(tab, group, query))

        if (query && groupTabs.length === 0) return null

        const collapsed = collapsedIds.has(group.id)

        return (
          <div key={group.id} className="group-card">
            <GroupRow
              group={group}
              tabs={groupTabs}
              collapsed={collapsed}
              allGroups={sortedGroups.map(g => ({ id: g.id, name: g.name }))}
              onToggleCollapse={() => toggleCollapse(group.id)}
              onRename={(name) => onRename(group.id, name)}
              onMerge={(targetGroupId) => onMerge(group.id, targetGroupId)}
              onPin={() => onPin(group.id, group.name)}
              onUnpin={() => onUnpin(group.id)}
            />
            {!collapsed && groupTabs.map(tab => <TabRow key={tab.id} tab={tab} />)}
          </div>
        )
      })}
    </div>
  )
}
