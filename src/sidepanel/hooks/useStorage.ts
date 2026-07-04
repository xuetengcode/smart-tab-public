import { useState, useEffect } from 'react'
import { getSessionState, getSyncState } from '../../lib/storage'
import type { SessionState, SyncState } from '../../types'

const EMPTY_SESSION: SessionState = {
  groups: {}, tabGroupMap: {}, tabs: [],
  tabParents: {}, tabCreatedOrder: {}, lastActiveAt: {}, sessions: [],
}
const DEFAULT_SYNC: SyncState = {
  pinnedGroups: {},
  settings: { nativeSync: false, autoGroup: true, keywordMap: {}, theme: 'system' },
  manualOverrides: {},
  renamedGroups: {},
}

export function useStorage(): { session: SessionState; sync: SyncState } {
  const [session, setSession] = useState<SessionState>(EMPTY_SESSION)
  const [sync, setSync] = useState<SyncState>(DEFAULT_SYNC)

  useEffect(() => {
    async function load() {
      const [s, sy] = await Promise.all([getSessionState(), getSyncState()])
      setSession(s)
      setSync(sy)
    }
    load()

    function handleChange() { load() }
    chrome.storage.onChanged.addListener(handleChange)
    return () => chrome.storage.onChanged.removeListener(handleChange)
  }, [])

  return { session, sync }
}
