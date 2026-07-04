interface Option {
  value: string
  label: string
}

interface Props {
  options: Option[]
  selected: string
  onSelect: (value: string) => void
  ariaLabel: string
}

export function ModeToggle({ options, selected, onSelect, ariaLabel }: Props) {
  return (
    <div className="mode-toggle" role="radiogroup" aria-label={ariaLabel}>
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          className={`mode-toggle-option${selected === option.value ? ' is-selected' : ''}`}
          aria-pressed={selected === option.value}
          onClick={() => onSelect(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
