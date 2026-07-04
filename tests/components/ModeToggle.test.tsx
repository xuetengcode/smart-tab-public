import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ModeToggle } from '../../src/sidepanel/components/ModeToggle'

describe('ModeToggle', () => {
  it('marks the selected option', () => {
    render(
      <ModeToggle
        options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]}
        selected="a"
        onSelect={vi.fn()}
        ariaLabel="Test toggle"
      />
    )
    expect(screen.getByRole('button', { name: 'A', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'B', pressed: false })).toBeInTheDocument()
  })

  it('calls onSelect with the clicked option value', async () => {
    const onSelect = vi.fn()
    render(
      <ModeToggle
        options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]}
        selected="a"
        onSelect={onSelect}
        ariaLabel="Test toggle"
      />
    )
    await userEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(onSelect).toHaveBeenCalledWith('b')
  })
})
