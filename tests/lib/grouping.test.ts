import { describe, it, expect } from 'vitest'
import { extractDomain, matchKeyword, groupTabs } from '../../src/lib/grouping'
import type { TabInfo } from '../../src/types'

const makeTab = (id: number, url: string, title: string): TabInfo => ({
  id, url, title, active: false, windowId: 1,
})

describe('extractDomain', () => {
  it('extracts hostname from a valid URL', () => {
    expect(extractDomain('https://github.com/user/repo')).toBe('github.com')
  })

  it('returns "unknown" for an invalid URL', () => {
    expect(extractDomain('not-a-url')).toBe('unknown')
  })

  it('handles subdomains', () => {
    expect(extractDomain('https://docs.google.com/doc')).toBe('docs.google.com')
  })
})

describe('matchKeyword', () => {
  it('returns group name when title contains keyword', () => {
    expect(matchKeyword('MDN Web Docs - Array', { mdn: 'Reference' })).toBe('Reference')
  })

  it('is case-insensitive', () => {
    expect(matchKeyword('Stack Overflow: How to...', { stackoverflow: 'Reference' })).toBe('Reference')
  })

  it('returns null when no keyword matches', () => {
    expect(matchKeyword('Some random page title', { mdn: 'Reference' })).toBeNull()
  })

  it('does not match a keyword spanning unrelated adjacent words', () => {
    expect(matchKeyword('Big Mailbox Cleanup', { gmail: 'Communication' })).toBeNull()
  })
})

describe('groupTabs', () => {
  it('groups tabs by domain when no keyword matches', () => {
    const tabs = [
      makeTab(1, 'https://example.com/a', 'Page A'),
      makeTab(2, 'https://example.com/b', 'Page B'),
    ]
    const groups = groupTabs(tabs, {})
    const group = groups['auto-example.com']
    expect(group).toBeDefined()
    expect(group.name).toBe('example.com')
    expect(group.tabIds).toEqual([1, 2])
    expect(group.source).toBe('domain')
  })

  it('uses keyword label when title matches', () => {
    const tabs = [makeTab(1, 'https://stackoverflow.com/q/1', 'Stack Overflow: closures')]
    const groups = groupTabs(tabs, { stackoverflow: 'Reference' })
    expect(groups['auto-stackoverflow.com'].name).toBe('Reference')
    expect(groups['auto-stackoverflow.com'].source).toBe('keyword')
  })

  it('most frequent keyword label wins when multiple labels match in a group', () => {
    const tabs = [
      makeTab(1, 'https://github.com/a', 'GitHub - repo-a'),
      makeTab(2, 'https://github.com/b', 'GitHub - repo-b'),
      makeTab(3, 'https://github.com/c', 'Vercel dashboard'),
    ]
    const groups = groupTabs(tabs, { github: 'Development', vercel: 'Deployment' })
    expect(groups['auto-github.com'].name).toBe('Development')
  })

  it('excludes manually overridden tabs from auto-grouping', () => {
    const tabs = [
      makeTab(1, 'https://github.com/a', 'GitHub - a'),
      makeTab(2, 'https://github.com/b', 'GitHub - b'),
    ]
    const groups = groupTabs(tabs, {}, { 1: 'manual-work' })
    expect(groups['auto-github.com'].tabIds).toEqual([2])
    expect(groups['manual-work'].tabIds).toEqual([1])
    expect(groups['manual-work'].source).toBe('manual')
  })

  it('merges overridden tabs into existing auto group when groupId matches', () => {
    const tabs = [makeTab(1, 'https://github.com/a', 'GitHub - a')]
    const groups = groupTabs(tabs, {}, { 2: 'auto-github.com' })
    expect(groups['auto-github.com'].tabIds).toContain(1)
    expect(groups['auto-github.com'].tabIds).toContain(2)
  })

  it('handles invalid URLs without throwing', () => {
    const tabs = [makeTab(1, 'not-a-url', 'Some Tab')]
    expect(() => groupTabs(tabs, {})).not.toThrow()
    const groups = groupTabs(tabs, {})
    expect(groups['auto-unknown']).toBeDefined()
  })

  it('produces a tabGroupMap entry for every tab', () => {
    const tabs = [
      makeTab(1, 'https://a.com/x', 'A'),
      makeTab(2, 'https://b.com/y', 'B'),
    ]
    const groups = groupTabs(tabs, {})
    const allTabIds = Object.values(groups).flatMap(g => g.tabIds)
    expect(allTabIds).toContain(1)
    expect(allTabIds).toContain(2)
  })
})
