import { groupTabs } from '../lib/grouping'
import { buildTabTree } from '../lib/tabGraph'
import { getSyncState, getSessionState, setSessionState } from '../lib/storage'
import { syncNativeGroups } from '../lib/nativeSync'
import type { TabInfo } from '../types'

async function getAllTabs(): Promise<TabInfo[]> {
  const tabs = await chrome.tabs.query({})
  return tabs
    .filter(t => t.id !== undefined)
    .map(t => ({
      id: t.id!,
      title: t.title ?? '',
      url: t.url ?? '',
      favIconUrl: t.favIconUrl,
      active: t.active,
      windowId: t.windowId,
    }))
}

async function regroup(): Promise<void> {
  const { settings, manualOverrides, pinnedGroups, renamedGroups } = await getSyncState()
  const { tabParents, tabCreatedOrder, lastActiveAt } = await getSessionState()

  const tabs = await getAllTabs()
  const sessions = buildTabTree(tabs, tabParents, tabCreatedOrder, lastActiveAt)

  if (!settings.autoGroup) {
    await setSessionState({ tabs, sessions })
    return
  }

  const groups = groupTabs(tabs, settings.keywordMap, manualOverrides)

  for (const groupId of Object.keys(pinnedGroups)) {
    if (groups[groupId]) {
      groups[groupId].pinned = true
      groups[groupId].name = pinnedGroups[groupId].name
    }
  }

  for (const [groupId, name] of Object.entries(renamedGroups)) {
    if (groups[groupId]) {
      groups[groupId].name = name
    }
  }

  const tabGroupMap: Record<number, string> = {}
  for (const group of Object.values(groups)) {
    for (const tabId of group.tabIds) {
      tabGroupMap[tabId] = group.id
    }
  }

  await setSessionState({ groups, tabGroupMap, tabs, sessions })

  if (settings.nativeSync) {
    await syncNativeGroups(groups)
  }
}

async function recordTabCreated(tab: chrome.tabs.Tab): Promise<void> {
  if (tab.id === undefined) return
  const { tabParents, tabCreatedOrder } = await getSessionState()
  const existingOrders = Object.values(tabCreatedOrder)
  const nextOrder = existingOrders.length === 0 ? 0 : Math.max(...existingOrders) + 1
  await setSessionState({
    tabParents: { ...tabParents, [tab.id]: tab.openerTabId },
    tabCreatedOrder: { ...tabCreatedOrder, [tab.id]: nextOrder },
  })
}

async function reparentOnRemoved(closedTabId: number): Promise<void> {
  const { tabParents, tabCreatedOrder, lastActiveAt } = await getSessionState()
  const parentOfClosed = tabParents[closedTabId]

  const updatedParents = { ...tabParents }
  for (const [childIdStr, parentId] of Object.entries(tabParents)) {
    if (parentId === closedTabId) {
      updatedParents[Number(childIdStr)] = parentOfClosed
    }
  }
  delete updatedParents[closedTabId]

  const updatedCreatedOrder = { ...tabCreatedOrder }
  delete updatedCreatedOrder[closedTabId]

  const updatedLastActiveAt = { ...lastActiveAt }
  delete updatedLastActiveAt[closedTabId]

  await setSessionState({
    tabParents: updatedParents,
    tabCreatedOrder: updatedCreatedOrder,
    lastActiveAt: updatedLastActiveAt,
  })
}

async function recordTabActivated(tabId: number): Promise<void> {
  const { lastActiveAt } = await getSessionState()
  await setSessionState({ lastActiveAt: { ...lastActiveAt, [tabId]: Date.now() } })
}

chrome.tabs.onCreated.addListener((tab) => { recordTabCreated(tab).then(() => regroup()) })
chrome.tabs.onRemoved.addListener((tabId) => { reparentOnRemoved(tabId).then(() => regroup()) })
chrome.tabs.onUpdated.addListener((_id, changeInfo) => {
  if (changeInfo.url || changeInfo.title) regroup()
})
chrome.tabs.onActivated.addListener(({ tabId }) => { recordTabActivated(tabId).then(() => regroup()) })

chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId })
})

chrome.commands.onCommand.addListener((command) => {
  if (command === 'open-sidepanel') {
    chrome.windows.getCurrent((w) => {
      if (w.id) chrome.sidePanel.open({ windowId: w.id })
    })
  }
})

chrome.runtime.onInstalled.addListener(() => { regroup() })
chrome.runtime.onStartup.addListener(() => { regroup() })
