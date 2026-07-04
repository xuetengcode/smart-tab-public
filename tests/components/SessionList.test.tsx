import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SessionList } from '../../src/sidepanel/components/SessionList'
import type { Session, TabNode, TabInfo } from '../../src/types'

const makeTab = (id: number, title: string): TabInfo => ({
  id, title, url: `https://example.com/${id}`, active: false, windowId: 1,
})

const makeSession = (
  rootId: number, title: string, lastActiveAt: number, createdOrder: number,
  children: TabNode[] = [],
): Session => ({
  root: { tab: makeTab(rootId, title), children },
  lastActiveAt,
  createdOrder,
})

describe('SessionList', () => {
  it('renders an empty message when there are no sessions', () => {
    render(<SessionList sessions={[]} query="" sortMode="active" />)
    expect(screen.getByText('No tabs open.')).toBeInTheDocument()
  })

  it('renders each session root and its nested children', () => {
    const child: TabNode = { tab: makeTab(2, 'Child Tab'), children: [] }
    const sessions = [makeSession(1, 'Root Tab', 100, 0, [child])]
    render(<SessionList sessions={sessions} query="" sortMode="active" />)
    expect(screen.getByText('Root Tab')).toBeInTheDocument()
    expect(screen.getByText('Child Tab')).toBeInTheDocument()
  })

  it('sorts by lastActiveAt descending when sortMode is active', () => {
    const sessions = [
      makeSession(1, 'Older Active', 100, 0),
      makeSession(2, 'Newer Active', 500, 1),
    ]
    render(<SessionList sessions={sessions} query="" sortMode="active" />)
    const titles = screen.getAllByText(/Active$/).map(el => el.textContent)
    expect(titles).toEqual(['Newer Active', 'Older Active'])
  })

  it('sorts by createdOrder ascending when sortMode is chronological', () => {
    const sessions = [
      makeSession(1, 'Second Opened', 100, 5),
      makeSession(2, 'First Opened', 500, 1),
    ]
    render(<SessionList sessions={sessions} query="" sortMode="chronological" />)
    const titles = screen.getAllByText(/Opened$/).map(el => el.textContent)
    expect(titles).toEqual(['First Opened', 'Second Opened'])
  })

  it('hides a session entirely when no tab in its tree matches the query', () => {
    const sessions = [makeSession(1, 'iPad review', 100, 0)]
    render(<SessionList sessions={sessions} query="laptop" sortMode="active" />)
    expect(screen.queryByText('iPad review')).not.toBeInTheDocument()
  })

  it('shows a session (with all its tabs) when any tab in its tree matches the query', () => {
    const child: TabNode = { tab: makeTab(2, 'Unrelated child'), children: [] }
    const sessions = [makeSession(1, 'iPad review', 100, 0, [child])]
    render(<SessionList sessions={sessions} query="ipad" sortMode="active" />)
    expect(screen.getByText('iPad review')).toBeInTheDocument()
    expect(screen.getByText('Unrelated child')).toBeInTheDocument()
  })
})
