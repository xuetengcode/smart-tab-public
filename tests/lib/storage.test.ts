import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import {
  getSessionState,
  getSyncState,
  updateSettings,
  setManualOverride,
  removeManualOverride,
  pinGroup,
  unpinGroup,
  renameGroup,
} from '../../src/lib/storage'

beforeEach(() => {
  vi.resetAllMocks()
})

describe('getSessionState', () => {
  it('returns empty state when storage is empty', async () => {
    (chrome.storage.session.get as Mock).mockResolvedValue({})
    const state = await getSessionState()
    expect(state).toEqual({ groups: {}, tabGroupMap: {}, tabs: [], tabParents: {}, tabCreatedOrder: {}, lastActiveAt: {}, sessions: [] })
  })

  it('returns stored groups and map', async () => {
    (chrome.storage.session.get as Mock).mockResolvedValue({
      groups: { 'g1': { id: 'g1', name: 'Dev', tabIds: [1], collapsed: false, source: 'domain', pinned: false } },
      tabGroupMap: { 1: 'g1' },
      tabs: [],
    })
    const state = await getSessionState()
    expect(state.groups['g1'].name).toBe('Dev')
    expect(state.tabGroupMap[1]).toBe('g1')
    expect(state.tabs).toEqual([])
    expect(state.tabParents).toEqual({})
    expect(state.tabCreatedOrder).toEqual({})
    expect(state.lastActiveAt).toEqual({})
    expect(state.sessions).toEqual([])
  })
})

describe('getSyncState', () => {
  it('returns defaults when storage is empty', async () => {
    (chrome.storage.sync.get as Mock).mockResolvedValue({})
    const state = await getSyncState()
    expect(state.settings.nativeSync).toBe(false)
    expect(state.settings.autoGroup).toBe(true)
    expect(state.settings.theme).toBe('system')
    expect(state.settings.keywordMap['github']).toBe('Development')
    expect(state.pinnedGroups).toEqual({})
    expect(state.manualOverrides).toEqual({})
    expect(state.renamedGroups).toEqual({})
  })
})

describe('updateSettings', () => {
  it('merges patch into existing settings', async () => {
    (chrome.storage.sync.get as Mock).mockResolvedValue({
      settings: { nativeSync: false, autoGroup: true, keywordMap: {} },
    })
    await updateSettings({ nativeSync: true })
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({
      settings: { nativeSync: true, autoGroup: true, theme: 'system', keywordMap: {} },
    })
  })
})

describe('setManualOverride', () => {
  it('adds tabId → groupId to manualOverrides', async () => {
    (chrome.storage.sync.get as Mock).mockResolvedValue({ manualOverrides: {} })
    await setManualOverride(5, 'my-group')
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({
      manualOverrides: { 5: 'my-group' },
    })
  })
})

describe('removeManualOverride', () => {
  it('removes the tabId from manualOverrides', async () => {
    (chrome.storage.sync.get as Mock).mockResolvedValue({ manualOverrides: { 5: 'my-group', 6: 'other' } })
    await removeManualOverride(5)
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({
      manualOverrides: { 6: 'other' },
    })
  })
})

describe('pinGroup', () => {
  it('adds groupId to pinnedGroups', async () => {
    (chrome.storage.sync.get as Mock).mockResolvedValue({ pinnedGroups: {} })
    await pinGroup('g1', 'Development')
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({
      pinnedGroups: { g1: { name: 'Development' } },
    })
  })
})

describe('unpinGroup', () => {
  it('removes groupId from pinnedGroups', async () => {
    (chrome.storage.sync.get as Mock).mockResolvedValue({ pinnedGroups: { g1: { name: 'Dev' }, g2: { name: 'Design' } } })
    await unpinGroup('g1')
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({
      pinnedGroups: { g2: { name: 'Design' } },
    })
  })
})

describe('renameGroup', () => {
  it('adds groupId to renamedGroups', async () => {
    (chrome.storage.sync.get as Mock).mockResolvedValue({ renamedGroups: {} })
    await renameGroup('g1', 'My Group')
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({
      renamedGroups: { g1: 'My Group' },
    })
  })
})
