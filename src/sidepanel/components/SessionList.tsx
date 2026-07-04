import type { Session, TabNode } from '../../types'
import { TabTree } from './TabTree'

interface Props {
  sessions: Session[]
  query: string
  sortMode: 'active' | 'chronological'
}

function nodeMatchesQuery(node: TabNode, q: string): boolean {
  const tab = node.tab
  const matches = tab.title.toLowerCase().includes(q) || tab.url.toLowerCase().includes(q)
  return matches || node.children.some(child => nodeMatchesQuery(child, q))
}

export function SessionList({ sessions, query, sortMode }: Props) {
  const sorted = [...sessions].sort((a, b) =>
    sortMode === 'active' ? b.lastActiveAt - a.lastActiveAt : a.createdOrder - b.createdOrder
  )

  const q = query.toLowerCase()
  const visible = q ? sorted.filter(session => nodeMatchesQuery(session.root, q)) : sorted

  if (visible.length === 0) {
    return <div className="group-list-empty">No tabs open.</div>
  }

  return (
    <div className="group-list">
      {visible.map(session => (
        <div key={session.root.tab.id} className="group-card">
          <TabTree node={session.root} depth={0} />
        </div>
      ))}
    </div>
  )
}
