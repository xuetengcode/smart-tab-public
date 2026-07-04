import { describe, it, expect } from 'vitest'
import { buildTabTree } from '../../src/lib/tabGraph'
import type { TabInfo } from '../../src/types'

const makeTab = (id: number): TabInfo => ({
  id, url: `https://example.com/${id}`, title: `Tab ${id}`, active: false, windowId: 1,
})

describe('buildTabTree', () => {
  it('treats a tab with no recorded parent as its own root', () => {
    const tabs = [makeTab(1)]
    const sessions = buildTabTree(tabs, {}, {}, {})
    expect(sessions).toHaveLength(1)
    expect(sessions[0].root.tab.id).toBe(1)
    expect(sessions[0].root.children).toEqual([])
  })

  it('builds a single-chain tree from parent pointers', () => {
    const tabs = [makeTab(1), makeTab(2), makeTab(3)]
    const tabParents = { 2: 1, 3: 2 }
    const sessions = buildTabTree(tabs, tabParents, {}, {})
    expect(sessions).toHaveLength(1)
    expect(sessions[0].root.tab.id).toBe(1)
    expect(sessions[0].root.children[0].tab.id).toBe(2)
    expect(sessions[0].root.children[0].children[0].tab.id).toBe(3)
  })

  it('builds a branching tree when multiple tabs share a parent', () => {
    const tabs = [makeTab(1), makeTab(2), makeTab(3)]
    const tabParents = { 2: 1, 3: 1 }
    const sessions = buildTabTree(tabs, tabParents, {}, {})
    expect(sessions).toHaveLength(1)
    const childIds = sessions[0].root.children.map(c => c.tab.id).sort()
    expect(childIds).toEqual([2, 3])
  })

  it('treats a tab whose recorded parent is no longer live as its own root', () => {
    const tabs = [makeTab(2)]
    const tabParents = { 2: 1 } // tab 1 is not in the live tabs list (already closed)
    const sessions = buildTabTree(tabs, tabParents, {}, {})
    expect(sessions).toHaveLength(1)
    expect(sessions[0].root.tab.id).toBe(2)
  })

  it('reflects a reparent-to-grandparent update already applied to tabParents', () => {
    // Simulates: 1 -> 2 -> 3 originally; tab 2 closed and the background worker
    // already updated tabParents so 3's parent is now 1 directly.
    const tabs = [makeTab(1), makeTab(3)]
    const tabParents = { 3: 1 }
    const sessions = buildTabTree(tabs, tabParents, {}, {})
    expect(sessions).toHaveLength(1)
    expect(sessions[0].root.tab.id).toBe(1)
    expect(sessions[0].root.children[0].tab.id).toBe(3)
  })

  it('computes lastActiveAt as the max across every tab in the session', () => {
    const tabs = [makeTab(1), makeTab(2)]
    const tabParents = { 2: 1 }
    const lastActiveAt = { 1: 100, 2: 500 }
    const sessions = buildTabTree(tabs, tabParents, {}, lastActiveAt)
    expect(sessions[0].lastActiveAt).toBe(500)
  })

  it('defaults lastActiveAt to 0 for tabs never activated', () => {
    const tabs = [makeTab(1)]
    const sessions = buildTabTree(tabs, {}, {}, {})
    expect(sessions[0].lastActiveAt).toBe(0)
  })

  it('uses the root tab createdOrder for the session', () => {
    const tabs = [makeTab(1), makeTab(2)]
    const tabParents = { 2: 1 }
    const tabCreatedOrder = { 1: 3, 2: 7 }
    const sessions = buildTabTree(tabs, tabParents, tabCreatedOrder, {})
    expect(sessions[0].createdOrder).toBe(3)
  })

  it('does not stack-overflow when tabParents contains a cycle', () => {
    const tabs = [makeTab(1), makeTab(2)]
    const tabParents = { 1: 2, 2: 1 } // mutual cycle — should never happen in practice, but must not crash
    expect(() => buildTabTree(tabs, tabParents, {}, {})).not.toThrow()
  })
})
