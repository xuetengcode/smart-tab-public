import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from '../../src/sidepanel/components/SearchBar'

describe('SearchBar', () => {
  it('renders an input with placeholder text', () => {
    render(<SearchBar query="" onChange={vi.fn()} />)
    expect(screen.getByPlaceholderText('Search tabs...')).toBeInTheDocument()
  })

  it('displays the current query value', () => {
    render(<SearchBar query="github" onChange={vi.fn()} />)
    expect(screen.getByDisplayValue('github')).toBeInTheDocument()
  })

  it('calls onChange with new value when user types', async () => {
    const onChange = vi.fn()
    render(<SearchBar query="" onChange={onChange} />)
    await userEvent.type(screen.getByRole('searchbox'), 'react')
    expect(onChange).toHaveBeenCalledWith('r')
    expect(onChange).toHaveBeenLastCalledWith('t')
  })

  it('calls onChange with empty string when cleared', async () => {
    const onChange = vi.fn()
    render(<SearchBar query="hello" onChange={onChange} />)
    await userEvent.clear(screen.getByRole('searchbox'))
    expect(onChange).toHaveBeenCalledWith('')
  })
})
