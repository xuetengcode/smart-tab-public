import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GroupRow } from '../../src/sidepanel/components/GroupRow'
import type { Group, TabInfo } from '../../src/types'

const makeGroup = (overrides: Partial<Group> = {}): Group => ({
  id: 'g1', name: 'Development', tabIds: [1, 2],
  collapsed: false, source: 'keyword', pinned: false, ...overrides,
})

const makeTabs = (): TabInfo[] => [
  { id: 1, title: 'GitHub - repo', url: 'https://github.com/repo', active: false, windowId: 1 },
  { id: 2, title: 'GitHub - issues', url: 'https://github.com/issues', active: false, windowId: 1 },
]

describe('GroupRow', () => {
  it('renders group name and tab count', () => {
    render(
      <GroupRow group={makeGroup()} tabs={makeTabs()} collapsed={false} allGroups={[{ id: 'g1', name: 'Development' }]}
        onToggleCollapse={vi.fn()} onRename={vi.fn()} onMerge={vi.fn()} onPin={vi.fn()} onUnpin={vi.fn()} />
    )
    expect(screen.getByText('Development')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('calls onToggleCollapse when header is clicked', async () => {
    const onToggle = vi.fn()
    render(
      <GroupRow group={makeGroup()} tabs={makeTabs()} collapsed={false} allGroups={[{ id: 'g1', name: 'Development' }]}
        onToggleCollapse={onToggle} onRename={vi.fn()} onMerge={vi.fn()} onPin={vi.fn()} onUnpin={vi.fn()} />
    )
    await userEvent.click(screen.getByRole('button', { name: /Development/ }))
    expect(onToggle).toHaveBeenCalledOnce()
  })

  it('shows pin indicator when group is pinned', () => {
    render(
      <GroupRow group={makeGroup({ pinned: true })} tabs={makeTabs()} collapsed={false} allGroups={[{ id: 'g1', name: 'Development' }]}
        onToggleCollapse={vi.fn()} onRename={vi.fn()} onMerge={vi.fn()} onPin={vi.fn()} onUnpin={vi.fn()} />
    )
    expect(screen.getByTitle('Pinned')).toBeInTheDocument()
  })

  it('calls onRename when rename is submitted', async () => {
    const onRename = vi.fn()
    render(
      <GroupRow group={makeGroup()} tabs={makeTabs()} collapsed={false} allGroups={[{ id: 'g1', name: 'Development' }, { id: 'g2', name: 'Design' }]}
        onToggleCollapse={vi.fn()} onRename={onRename} onMerge={vi.fn()} onPin={vi.fn()} onUnpin={vi.fn()} />
    )
    await userEvent.click(screen.getByTitle('Rename group'))
    const input = screen.getByRole('textbox')
    await userEvent.clear(input)
    await userEvent.type(input, 'New Name')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onRename).toHaveBeenCalledWith('New Name')
  })

  it('does not call onRename when Escape is pressed during rename', async () => {
    const onRename = vi.fn()
    render(
      <GroupRow group={makeGroup()} tabs={makeTabs()} collapsed={false} allGroups={[{ id: 'g1', name: 'Development' }]}
        onToggleCollapse={vi.fn()} onRename={onRename} onMerge={vi.fn()} onPin={vi.fn()} onUnpin={vi.fn()} />
    )
    await userEvent.click(screen.getByTitle('Rename group'))
    const input = screen.getByRole('textbox')
    await userEvent.clear(input)
    await userEvent.type(input, 'New Name')
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(onRename).not.toHaveBeenCalled()
  })

  it('calls onMerge with target group id when merge is selected', async () => {
    const onMerge = vi.fn()
    render(
      <GroupRow group={makeGroup({ id: 'g1', name: 'Development' })} tabs={makeTabs()} collapsed={false}
        allGroups={[{ id: 'g1', name: 'Development' }, { id: 'g2', name: 'Design' }]}
        onToggleCollapse={vi.fn()} onRename={vi.fn()} onMerge={onMerge} onPin={vi.fn()} onUnpin={vi.fn()} />
    )
    await userEvent.selectOptions(screen.getByTitle('Merge into...'), 'Design')
    expect(onMerge).toHaveBeenCalledWith('g2')
  })
})
