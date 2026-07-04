interface Props {
  query: string
  onChange: (q: string) => void
}

export function SearchBar({ query, onChange }: Props) {
  return (
    <div className="search-bar-wrap">
      <input
        type="search"
        role="searchbox"
        placeholder="Search tabs..."
        value={query}
        onChange={(e) => onChange(e.target.value)}
        className="search-bar-input"
      />
    </div>
  )
}
