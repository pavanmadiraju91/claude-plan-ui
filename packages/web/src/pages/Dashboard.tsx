import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePlans } from '../hooks/usePlans.ts'
import { useQueryClient } from '@tanstack/react-query'
import { fetchPlans } from '../lib/api.ts'
import { relativeDate, formatBytes } from '../lib/format.ts'
import type { PlanSummary } from '../types.ts'

type ViewMode = 'details' | 'icons'

export function Dashboard() {
  const [search, setSearch] = useState('')
  const [project, setProject] = useState('')
  const [sort, setSort] = useState('-date')
  const [type, setType] = useState('all')
  const [viewMode, setViewMode] = useState<ViewMode>('details')
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const { data, isLoading, error } = usePlans({ search, project, sort, type })

  const handleRefresh = useCallback(() => {
    fetchPlans({ search, project, sort, type, refresh: true }).then(d => {
      queryClient.setQueryData(['plans', { search, project, sort, type }], d)
    })
  }, [search, project, sort, type, queryClient])

  const openPlan = (slug: string) => navigate(`/plan/${slug}`)

  return (
    <div className="win-window" style={{ flex: 1 }}>
      {/* Title Bar */}
      <div className="win-titlebar">
        <span style={{ fontSize: 14 }}>&#128193;</span>
        <span className="win-titlebar-text">
          C:\\.claude\\plans{project ? `\\${project}` : ''}
        </span>
        <div className="win-titlebar-buttons">
          <button className="win-titlebar-btn">_</button>
          <button className="win-titlebar-btn">&#9633;</button>
          <button className="win-titlebar-btn">&times;</button>
        </div>
      </div>

      {/* Menu Bar */}
      <div className="win-menubar">
        <span className="win-menu-item"><u>F</u>ile</span>
        <span className="win-menu-item"><u>E</u>dit</span>
        <span className="win-menu-item"><u>V</u>iew</span>
        <span className="win-menu-item"><u>T</u>ools</span>
        <span className="win-menu-item"><u>H</u>elp</span>
      </div>

      {/* Toolbar */}
      <div className="win-toolbar">
        <input
          className="win-input"
          style={{ width: 200 }}
          placeholder="Search plans..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="win-toolbar-separator" />

        <select className="win-select" value={type} onChange={e => setType(e.target.value)} style={{ width: 100 }}>
          <option value="all">All Plans</option>
          <option value="main">Main Only</option>
          <option value="agent">Agent Only</option>
        </select>

        <div className="win-toolbar-separator" />

        {/* View toggle buttons */}
        <button
          className={`win-btn win-btn-sm${viewMode === 'details' ? '' : ''}`}
          onClick={() => setViewMode('details')}
          title="Details"
          style={{
            minWidth: 24,
            padding: '2px 6px',
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            background: viewMode === 'details' ? 'var(--surface-dark)' : undefined,
            boxShadow: viewMode === 'details'
              ? 'inset 1px 1px var(--border-darkest), inset -1px -1px var(--border-lightest)'
              : undefined,
          }}
        >&#9776;</button>
        <button
          className="win-btn win-btn-sm"
          onClick={() => setViewMode('icons')}
          title="Large Icons"
          style={{
            minWidth: 24,
            padding: '2px 6px',
            fontSize: 11,
            background: viewMode === 'icons' ? 'var(--surface-dark)' : undefined,
            boxShadow: viewMode === 'icons'
              ? 'inset 1px 1px var(--border-darkest), inset -1px -1px var(--border-lightest)'
              : undefined,
          }}
        >&#9638;</button>

        <div style={{ flex: 1 }} />
        <button className="win-btn win-btn-sm" onClick={handleRefresh}>&#8635; Refresh</button>
      </div>

      {/* Main area: sidebar + content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* === Left Sidebar: Project Tree === */}
        <div style={{
          width: 200,
          background: '#FFFFFF',
          borderRight: '1px solid var(--border-dark)',
          overflow: 'auto',
          boxShadow: 'inset 1px 1px var(--border-darkest), inset -1px -1px var(--border-lightest)',
        }}>
          <div style={{ padding: 'var(--space-1)' }}>
            {/* All Plans */}
            <TreeItem
              icon="&#128187;"
              label="All Plans"
              active={project === ''}
              onClick={() => setProject('')}
              bold
            />

            {data?.projects.map(p => (
              <TreeItem
                key={p}
                icon="&#128193;"
                label={p}
                active={project === p}
                onClick={() => setProject(p)}
                indent={1}
              />
            ))}
          </div>
        </div>

        {/* === Right Content: List/Icons === */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Address bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: '2px var(--space-2)',
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border-dark)',
            fontSize: 'var(--text-xs)',
          }}>
            <span style={{ fontWeight: 'bold' }}>Address</span>
            <div className="win-input" style={{
              flex: 1,
              padding: '2px 6px',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-xs)',
              cursor: 'default',
            }}>
              C:\\.claude\\plans{project ? `\\${project}` : ''}
            </div>
          </div>

          {/* Content area */}
          <div style={{ flex: 1, overflow: 'auto', background: '#FFFFFF' }}>
            {isLoading && (
              <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
                <div className="pixel-text" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  &#9203; Scanning plans...
                </div>
              </div>
            )}

            {error && (
              <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
                <span style={{ fontSize: 32 }}>&#9888;</span>
                <p style={{ fontWeight: 'bold', marginTop: 'var(--space-2)' }}>Cannot access C:\\.claude\\plans</p>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
                  Make sure the API server is running on port 3001
                </p>
              </div>
            )}

            {data && data.plans.length === 0 && !isLoading && (
              <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
                <span style={{ fontSize: 32 }}>&#128194;</span>
                <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)', color: 'var(--text-secondary)' }}>
                  This folder is empty.
                </p>
              </div>
            )}

            {data && data.plans.length > 0 && viewMode === 'details' && (
              <DetailsView
                plans={data.plans}
                selectedSlug={selectedSlug}
                onSelect={setSelectedSlug}
                onOpen={openPlan}
                sort={sort}
                onSort={setSort}
              />
            )}

            {data && data.plans.length > 0 && viewMode === 'icons' && (
              <IconsView
                plans={data.plans}
                selectedSlug={selectedSlug}
                onSelect={setSelectedSlug}
                onOpen={openPlan}
              />
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="win-statusbar">
        <span className="win-statusbar-panel">
          {data ? `${data.total} object${data.total !== 1 ? 's' : ''}` : ''}
        </span>
        <span className="win-statusbar-panel">
          {selectedSlug && data
            ? (() => {
                const p = data.plans.find(x => x.slug === selectedSlug)
                return p ? `${p.heading || p.title} — ${formatBytes(p.sizeBytes)}` : ''
              })()
            : data?.claudeHome || ''
          }
        </span>
      </div>
    </div>
  )
}

/* ============================
   Tree Item (sidebar)
   ============================ */
function TreeItem({ icon, label, active, onClick, bold, indent }: {
  icon: string
  label: string
  active: boolean
  onClick: () => void
  bold?: boolean
  indent?: number
}) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '1px 4px',
        paddingLeft: indent ? indent * 16 + 4 : 4,
        cursor: 'default',
        background: active ? 'var(--highlight)' : 'transparent',
        color: active ? 'var(--highlight-text)' : 'var(--text)',
        fontSize: 'var(--text-xs)',
        fontWeight: bold ? 'bold' : 'normal',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      <span style={{ fontSize: 12, flexShrink: 0 }}>{icon}</span>
      <span className="truncate">{label}</span>
    </div>
  )
}

/* ============================
   Details View (Explorer list)
   ============================ */
function DetailsView({ plans, selectedSlug, onSelect, onOpen, sort, onSort }: {
  plans: PlanSummary[]
  selectedSlug: string | null
  onSelect: (slug: string) => void
  onOpen: (slug: string) => void
  sort: string
  onSort: (s: string) => void
}) {
  const toggleSort = (field: string) => {
    if (sort === field) onSort(`-${field}`)
    else if (sort === `-${field}`) onSort(field)
    else onSort(`-${field}`)
  }

  const sortIndicator = (field: string) => {
    if (sort === field) return ' \u25B2'
    if (sort === `-${field}`) return ' \u25BC'
    return ''
  }

  return (
    <div style={{ fontSize: 'var(--text-xs)' }}>
      {/* Column Headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '24px 1fr 120px 80px 100px 60px',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border-darkest)',
        position: 'sticky',
        top: 0,
        zIndex: 1,
      }}>
        <div style={colHeaderStyle}></div>
        <div style={colHeaderStyle} onClick={() => toggleSort('name')}>
          Name{sortIndicator('name')}
        </div>
        <div style={colHeaderStyle} onClick={() => toggleSort('date')}>
          Date Modified{sortIndicator('date')}
        </div>
        <div style={colHeaderStyle}>Project</div>
        <div style={colHeaderStyle}>Type</div>
        <div style={colHeaderStyle} onClick={() => toggleSort('size')}>
          Size{sortIndicator('size')}
        </div>
      </div>

      {/* Rows */}
      {plans.map(plan => {
        const isSelected = plan.slug === selectedSlug
        return (
          <div
            key={plan.slug}
            onClick={() => onSelect(plan.slug)}
            onDoubleClick={() => onOpen(plan.slug)}
            style={{
              display: 'grid',
              gridTemplateColumns: '24px 1fr 120px 80px 100px 60px',
              padding: '1px 0',
              cursor: 'default',
              background: isSelected ? 'var(--highlight)' : 'transparent',
              color: isSelected ? 'var(--highlight-text)' : 'var(--text)',
            }}
          >
            <div style={cellStyle}>
              <span style={{ fontSize: 14 }}>{plan.isAgentPlan ? '\u{1F916}' : '\u{1F4C4}'}</span>
            </div>
            <div style={{ ...cellStyle, fontWeight: 'normal' }} title={plan.heading || plan.title}>
              {plan.heading || plan.title}
            </div>
            <div style={cellStyle}>
              {relativeDate(plan.modifiedAt)}
            </div>
            <div style={cellStyle}>
              {plan.project?.projectName || ''}
            </div>
            <div style={cellStyle}>
              {plan.isAgentPlan ? 'Agent Plan' : 'Plan'}
              {plan.childSlugs.length > 0 ? ` (+${plan.childSlugs.length})` : ''}
            </div>
            <div style={{ ...cellStyle, textAlign: 'right' }}>
              {formatBytes(plan.sizeBytes)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const colHeaderStyle: React.CSSProperties = {
  padding: '2px 8px',
  cursor: 'default',
  userSelect: 'none',
  fontWeight: 'bold',
  borderRight: '1px solid var(--border-dark)',
  boxShadow: 'inset 0 -1px var(--border-darkest), inset 0 1px var(--border-lightest)',
  whiteSpace: 'nowrap',
}

const cellStyle: React.CSSProperties = {
  padding: '2px 8px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}

/* ============================
   Large Icons View
   ============================ */
function IconsView({ plans, selectedSlug, onSelect, onOpen }: {
  plans: PlanSummary[]
  selectedSlug: string | null
  onSelect: (slug: string) => void
  onOpen: (slug: string) => void
}) {
  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: 'var(--space-2)',
      padding: 'var(--space-3)',
      alignContent: 'flex-start',
    }}>
      {plans.map(plan => {
        const isSelected = plan.slug === selectedSlug
        const displayName = plan.heading || plan.title
        // Truncate to ~30 chars for icon label
        const shortName = displayName.length > 32 ? displayName.slice(0, 30) + '...' : displayName
        return (
          <div
            key={plan.slug}
            onClick={() => onSelect(plan.slug)}
            onDoubleClick={() => onOpen(plan.slug)}
            style={{
              width: 90,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              padding: 'var(--space-1)',
              cursor: 'default',
            }}
          >
            <div style={{
              fontSize: 32,
              lineHeight: 1,
              padding: 2,
              outline: isSelected ? '1px dotted var(--text)' : 'none',
              background: isSelected ? 'var(--highlight)' : 'transparent',
              color: isSelected ? 'var(--highlight-text)' : 'inherit',
            }}>
              {plan.isAgentPlan ? '\u{1F916}' : '\u{1F4C4}'}
            </div>
            <div style={{
              fontSize: 'var(--text-xs)',
              textAlign: 'center',
              lineHeight: 1.2,
              wordBreak: 'break-word',
              maxWidth: 88,
              background: isSelected ? 'var(--highlight)' : 'transparent',
              color: isSelected ? 'var(--highlight-text)' : 'var(--text)',
              padding: '0 2px',
            }}>
              {shortName}
            </div>
            {plan.project && (
              <div style={{
                fontSize: 9,
                color: isSelected ? 'var(--highlight-text)' : 'var(--text-secondary)',
                textAlign: 'center',
                opacity: 0.8,
              }}>
                {plan.project.projectName}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
