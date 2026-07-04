import type { TabInfo, Group } from '../types'

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return 'unknown'
  }
}

export function matchKeyword(title: string, keywordMap: Record<string, string>): string | null {
  // Extract alphanumeric tokens from title
  const tokens: string[] = title.toLowerCase().match(/[a-z0-9]+/g) ?? []

  for (const [keyword, groupName] of Object.entries(keywordMap)) {
    const keywordLower = keyword.toLowerCase()

    // Check if keyword matches a single token exactly
    if (tokens.includes(keywordLower)) return groupName

    // Check if keyword matches the concatenation of two adjacent tokens
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i] + tokens[i + 1] === keywordLower) return groupName
    }
  }

  return null
}

export function groupTabs(
  tabs: TabInfo[],
  keywordMap: Record<string, string> = {},
  manualOverrides: Record<number, string> = {},
): Record<string, Group> {
  const overriddenIds = new Set(Object.keys(manualOverrides).map(Number))

  // Domain pass
  const domainBuckets: Record<string, TabInfo[]> = {}
  for (const tab of tabs) {
    if (overriddenIds.has(tab.id)) continue
    const domain = extractDomain(tab.url)
    ;(domainBuckets[domain] ??= []).push(tab)
  }

  const groups: Record<string, Group> = {}

  // Keyword pass — determine name per domain bucket
  for (const [domain, domainTabs] of Object.entries(domainBuckets)) {
    const labelCounts: Record<string, number> = {}
    for (const tab of domainTabs) {
      const label = matchKeyword(tab.title, keywordMap)
      if (label) labelCounts[label] = (labelCounts[label] ?? 0) + 1
    }

    const hasKeyword = Object.keys(labelCounts).length > 0
    const name = hasKeyword
      ? Object.entries(labelCounts).sort((a, b) => b[1] - a[1])[0][0]
      : domain

    const groupId = `auto-${domain}`
    groups[groupId] = {
      id: groupId,
      name,
      tabIds: domainTabs.map(t => t.id),
      collapsed: false,
      source: hasKeyword ? 'keyword' : 'domain',
      pinned: false,
    }
  }

  // Apply manual overrides
  for (const [tabIdStr, groupId] of Object.entries(manualOverrides)) {
    const tabId = Number(tabIdStr)
    if (groups[groupId]) {
      groups[groupId].tabIds.push(tabId)
    } else {
      groups[groupId] = {
        id: groupId,
        name: groupId,
        tabIds: [tabId],
        collapsed: false,
        source: 'manual',
        pinned: false,
      }
    }
  }

  return groups
}
