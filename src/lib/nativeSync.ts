import type { Group } from '../types'

const COLORS: chrome.tabGroups.ColorEnum[] = [
  'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange',
]

export async function syncNativeGroups(groups: Record<string, Group>): Promise<void> {
  try {
    const existing = await chrome.tabGroups.query({})
    const byTitle: Record<string, number> = {}
    for (const g of existing) {
      if (g.title) byTitle[g.title] = g.id
    }

    let colorIdx = 0
    for (const group of Object.values(groups)) {
      if (group.tabIds.length === 0) continue
      try {
        if (byTitle[group.name] !== undefined) {
          await chrome.tabs.group({ tabIds: group.tabIds, groupId: byTitle[group.name] })
        } else {
          const nativeId = await chrome.tabs.group({ tabIds: group.tabIds })
          await chrome.tabGroups.update(nativeId, {
            title: group.name,
            color: COLORS[colorIdx % COLORS.length],
            collapsed: group.collapsed,
          })
          colorIdx++
        }
      } catch {
        // individual group failure — skip and continue
      }
    }
  } catch {
    // tabGroups API unavailable — silently no-op
  }
}
