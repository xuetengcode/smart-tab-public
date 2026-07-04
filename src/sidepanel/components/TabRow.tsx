import type { TabInfo } from '../../types'

interface Props {
  tab: TabInfo
}

export function TabRow({ tab }: Props) {
  function handleClick() {
    chrome.tabs.update(tab.id, { active: true })
    chrome.windows.update(tab.windowId, { focused: true })
  }

  return (
    <div
      onClick={handleClick}
      className={`tab-row${tab.active ? ' is-active' : ''}`}
    >
      {tab.favIconUrl ? (
        <img src={tab.favIconUrl} width={14} height={14} alt="" className="tab-row-favicon" />
      ) : (
        <span className="tab-row-favicon tab-row-favicon-placeholder" />
      )}
      <span className="tab-row-title">
        {tab.title || tab.url}
      </span>
    </div>
  )
}
