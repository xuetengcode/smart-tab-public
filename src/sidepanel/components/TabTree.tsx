import type { TabNode } from '../../types'
import { TabRow } from './TabRow'

interface Props {
  node: TabNode
  depth: number
}

export function TabTree({ node, depth }: Props) {
  return (
    <>
      <div style={{ paddingLeft: `${depth * 16}px` }}>
        <TabRow tab={node.tab} />
      </div>
      {node.children.map(child => (
        <TabTree key={child.tab.id} node={child} depth={depth + 1} />
      ))}
    </>
  )
}
