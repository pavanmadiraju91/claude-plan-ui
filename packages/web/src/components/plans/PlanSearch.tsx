interface PlanSearchProps {
  search: string
  onSearch: (v: string) => void
  project: string
  onProject: (v: string) => void
  sort: string
  onSort: (v: string) => void
  type: string
  onType: (v: string) => void
  projects: string[]
  onRefresh: () => void
}

export function PlanSearch({
  search, onSearch,
  project, onProject,
  sort, onSort,
  type, onType,
  projects,
  onRefresh,
}: PlanSearchProps) {
  return (
    <div className="win-toolbar" style={{ flexWrap: 'wrap', gap: 'var(--space-2)' }}>
      <input
        className="win-input"
        style={{ width: 220 }}
        placeholder="Search plans..."
        value={search}
        onChange={e => onSearch(e.target.value)}
      />

      <div className="win-toolbar-separator" />

      <label style={{ fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 4 }}>
        Project:
        <select className="win-select" value={project} onChange={e => onProject(e.target.value)}>
          <option value="">All</option>
          {projects.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </label>

      <label style={{ fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 4 }}>
        Sort:
        <select className="win-select" value={sort} onChange={e => onSort(e.target.value)}>
          <option value="-date">Newest first</option>
          <option value="date">Oldest first</option>
          <option value="name">Name A-Z</option>
          <option value="-name">Name Z-A</option>
          <option value="-size">Largest first</option>
          <option value="size">Smallest first</option>
        </select>
      </label>

      <label style={{ fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 4 }}>
        Type:
        <select className="win-select" value={type} onChange={e => onType(e.target.value)}>
          <option value="all">All plans</option>
          <option value="main">Main only</option>
          <option value="agent">Agent only</option>
        </select>
      </label>

      <div style={{ flex: 1 }} />

      <button className="win-btn win-btn-sm" onClick={onRefresh}>
        &#8635; Refresh
      </button>
    </div>
  )
}
