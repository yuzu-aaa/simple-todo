import { filters, sorts, type Preferences } from '../types/task.ts'

export function ListControls({ value, onChange }: {
  value: Preferences
  onChange: (preferences: Partial<Preferences>) => void
}) {
  return <div className="list-controls">
    <div className="filters" role="group" aria-label="絞り込み">
      {(Object.keys(filters) as Preferences['filter'][]).map(filter =>
        <button key={filter} aria-pressed={value.filter === filter} onClick={() => onChange({ filter })}>
          {filters[filter]}
        </button>)}
    </div>
    <label className="sort">
      <span>並べ替え</span>
      <select value={value.sort} onChange={event => onChange({ sort: event.target.value as Preferences['sort'] })}>
        {Object.entries(sorts).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
  </div>
}
