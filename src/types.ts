export type GroupSource = 'domain' | 'keyword' | 'manual'

export interface TabInfo {
  id: number
  title: string
  url: string
  favIconUrl?: string
  active: boolean
  windowId: number
}

export interface Group {
  id: string
  name: string
  tabIds: number[]
  collapsed: boolean
  source: GroupSource
  pinned: boolean
}

export interface Settings {
  nativeSync: boolean
  autoGroup: boolean
  keywordMap: Record<string, string>
  theme: 'system' | 'light' | 'dark'
}

export interface TabNode {
  tab: TabInfo
  children: TabNode[]
}

export interface Session {
  root: TabNode
  lastActiveAt: number
  createdOrder: number
}

export interface SessionState {
  groups: Record<string, Group>
  tabGroupMap: Record<number, string>
  tabs: TabInfo[]
  tabParents: Record<number, number | undefined>
  tabCreatedOrder: Record<number, number>
  lastActiveAt: Record<number, number>
  sessions: Session[]
}

export interface SyncState {
  pinnedGroups: Record<string, { name: string }>
  settings: Settings
  manualOverrides: Record<number, string>
  renamedGroups: Record<string, string>
}
