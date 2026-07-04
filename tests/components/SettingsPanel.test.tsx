import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SettingsPanel } from '../../src/sidepanel/components/SettingsPanel'
import type { Settings } from '../../src/types'

const DEFAULT_SETTINGS: Settings = {
  nativeSync: false,
  autoGroup: true,
  keywordMap: { github: 'Development' },
  theme: 'system',
}

describe('SettingsPanel', () => {
  it('renders native sync toggle with current value', () => {
    render(<SettingsPanel settings={DEFAULT_SETTINGS} onUpdate={vi.fn()} />)
    const toggle = screen.getByLabelText('Sync with Chrome tab groups')
    expect(toggle).not.toBeChecked()
  })

  it('calls onUpdate with nativeSync: true when toggled on', async () => {
    const onUpdate = vi.fn()
    render(<SettingsPanel settings={DEFAULT_SETTINGS} onUpdate={onUpdate} />)
    await userEvent.click(screen.getByLabelText('Sync with Chrome tab groups'))
    expect(onUpdate).toHaveBeenCalledWith({ nativeSync: true })
  })

  it('renders autoGroup toggle with current value', () => {
    render(<SettingsPanel settings={DEFAULT_SETTINGS} onUpdate={vi.fn()} />)
    const toggle = screen.getByLabelText('Auto-grouping')
    expect(toggle).toBeChecked()
  })

  it('renders existing keyword map entries', () => {
    render(<SettingsPanel settings={DEFAULT_SETTINGS} onUpdate={vi.fn()} />)
    expect(screen.getByText('github')).toBeInTheDocument()
    expect(screen.getByText('Development')).toBeInTheDocument()
  })

  it('renders theme options with the current selection marked', () => {
    render(<SettingsPanel settings={DEFAULT_SETTINGS} onUpdate={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'System', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Light', pressed: false })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dark', pressed: false })).toBeInTheDocument()
  })

  it('calls onUpdate with theme: "dark" when Dark is selected', async () => {
    const onUpdate = vi.fn()
    render(<SettingsPanel settings={DEFAULT_SETTINGS} onUpdate={onUpdate} />)
    await userEvent.click(screen.getByRole('button', { name: 'Dark' }))
    expect(onUpdate).toHaveBeenCalledWith({ theme: 'dark' })
  })
})
