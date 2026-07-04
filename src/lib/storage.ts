import type { SessionState, SyncState, Settings } from '../types'

const DEFAULT_SETTINGS: Settings = {
  nativeSync: false,
  autoGroup: true,
  theme: 'system',
  keywordMap: {
    figma: 'Design', design: 'Design', mockup: 'Design', sketch: 'Design',
    stackoverflow: 'Reference', mdn: 'Reference', docs: 'Reference',
    gmail: 'Communication', calendar: 'Communication', meet: 'Communication',
    slack: 'Communication', notion: 'Communication',
    youtube: 'Entertainment', netflix: 'Entertainment', spotify: 'Entertainment', twitch: 'Entertainment',
    github: 'Development', gitlab: 'Development', jira: 'Development',
    linear: 'Development', vercel: 'Development',
  },
}

export async function getSessionState(): Promise<SessionState> {
  const r = await chrome.storage.session.get(['groups', 'tabGroupMap', 'tabs', 'tabParents', 'tabCreatedOrder', 'lastActiveAt', 'sessions'])
  return {
    groups: r.groups ?? {},
    tabGroupMap: r.tabGroupMap ?? {},
    tabs: r.tabs ?? [],
    tabParents: r.tabParents ?? {},
    tabCreatedOrder: r.tabCreatedOrder ?? {},
    lastActiveAt: r.lastActiveAt ?? {},
    sessions: r.sessions ?? [],
  }
}

export async function setSessionState(state: Partial<SessionState>): Promise<void> {
  await chrome.storage.session.set(state)
}

export async function getSyncState(): Promise<SyncState> {
  const r = await chrome.storage.sync.get(['pinnedGroups', 'settings', 'manualOverrides', 'renamedGroups'])
  return {
    pinnedGroups: r.pinnedGroups ?? {},
    settings: { ...DEFAULT_SETTINGS, ...(r.settings ?? {}) },
    manualOverrides: r.manualOverrides ?? {},
    renamedGroups: r.renamedGroups ?? {},
  }
}

export async function setSyncState(state: Partial<SyncState>): Promise<void> {
  await chrome.storage.sync.set(state)
}

export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  const { settings } = await getSyncState()
  await chrome.storage.sync.set({ settings: { ...settings, ...patch } })
}

export async function setManualOverride(tabId: number, groupId: string): Promise<void> {
  const { manualOverrides } = await getSyncState()
  await chrome.storage.sync.set({ manualOverrides: { ...manualOverrides, [tabId]: groupId } })
}

export async function removeManualOverride(tabId: number): Promise<void> {
  const { manualOverrides } = await getSyncState()
  const updated = { ...manualOverrides }
  delete updated[tabId]
  await chrome.storage.sync.set({ manualOverrides: updated })
}

export async function pinGroup(groupId: string, name: string): Promise<void> {
  const { pinnedGroups } = await getSyncState()
  await chrome.storage.sync.set({ pinnedGroups: { ...pinnedGroups, [groupId]: { name } } })
}

export async function unpinGroup(groupId: string): Promise<void> {
  const { pinnedGroups } = await getSyncState()
  const updated = { ...pinnedGroups }
  delete updated[groupId]
  await chrome.storage.sync.set({ pinnedGroups: updated })
}

export async function renameGroup(groupId: string, name: string): Promise<void> {
  const { renamedGroups } = await getSyncState()
  await chrome.storage.sync.set({ renamedGroups: { ...renamedGroups, [groupId]: name } })
}
