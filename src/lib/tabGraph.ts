import type { TabInfo, TabNode, Session } from '../types'

export function buildTabTree(
  tabs: TabInfo[],
  tabParents: Record<number, number | undefined>,
  tabCreatedOrder: Record<number, number>,
  lastActiveAt: Record<number, number>,
): Session[] {
  const tabById = new Map(tabs.map(t => [t.id, t]))

  // Cycle guard: tabParents shouldn't ever form a loop given how the background
  // worker maintains it, but this keeps a malformed/stale storage value from
  // recursing forever.
  function findRootId(tabId: number, seen: Set<number> = new Set()): number {
    if (seen.has(tabId)) return tabId
    seen.add(tabId)
    const parentId = tabParents[tabId]
    if (parentId === undefined || !tabById.has(parentId)) return tabId
    return findRootId(parentId, seen)
  }

  const childrenByParent = new Map<number, number[]>()
  const rootIds = new Set<number>()

  for (const tab of tabs) {
    rootIds.add(findRootId(tab.id))
    const parentId = tabParents[tab.id]
    if (parentId !== undefined && tabById.has(parentId)) {
      const siblings = childrenByParent.get(parentId) ?? []
      siblings.push(tab.id)
      childrenByParent.set(parentId, siblings)
    }
  }

  function buildNode(tabId: number, ancestors: Set<number> = new Set()): TabNode {
    const tab = tabById.get(tabId)!
    const children = ancestors.has(tabId)
      ? []
      : (childrenByParent.get(tabId) ?? []).map(childId => buildNode(childId, new Set(ancestors).add(tabId)))
    return { tab, children }
  }

  function maxLastActive(node: TabNode): number {
    return Math.max(lastActiveAt[node.tab.id] ?? 0, ...node.children.map(maxLastActive), 0)
  }

  return Array.from(rootIds).map(rootId => {
    const root = buildNode(rootId)
    return {
      root,
      lastActiveAt: maxLastActive(root),
      createdOrder: tabCreatedOrder[rootId] ?? 0,
    }
  })
}
