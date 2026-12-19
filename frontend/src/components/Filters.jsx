import { STATUSES, PRIORITIES, TYPES } from '../constants';

export default function Filters({ filters, onChange, onReset }) {
  return (
    <div className="filters">
      <div className="search-field">
        <span aria-hidden="true">⌕</span>
        <input aria-label="Search tasks" placeholder="Search tasks..."
          value={filters.search} onChange={(e) => onChange('search', e.target.value)} />
        {filters.search &&
          <button type="button" className="close-button" aria-label="Clear search"
            onClick={() => onChange('search', '')}>×</button>}
      </div>
      {[
        ['status', STATUSES], ['priority', PRIORITIES], ['type', TYPES]
      ].map(([name, options]) => (
        <select key={name} className="filter-select" aria-label={`Filter by ${name}`}
          value={filters[name]} onChange={(e) => onChange(name, e.target.value)}>
          <option value="">All {name === 'status' ? 'statuses' : name === 'priority' ? 'priorities' : 'types'}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      ))}
      {Object.values(filters).some(Boolean) &&
        <button className="text-button" onClick={onReset}>Clear filters</button>}
    </div>
  );
}
