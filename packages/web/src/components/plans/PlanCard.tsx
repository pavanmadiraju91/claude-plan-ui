import { useNavigate } from 'react-router-dom'
import type { PlanSummary } from '../../types.ts'
import { relativeDate, formatBytes } from '../../lib/format.ts'

interface PlanCardProps {
  plan: PlanSummary
}

export function PlanCard({ plan }: PlanCardProps) {
  const navigate = useNavigate()
  const displayTitle = plan.heading || plan.title

  return (
    <div
      className="win-card"
      onClick={() => navigate(`/plan/${plan.slug}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter') navigate(`/plan/${plan.slug}`)
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
        <span style={{ fontSize: 20, lineHeight: 1 }}>
          {plan.isAgentPlan ? '\u{1F916}' : '\u{1F4CB}'}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            className="pixel-text truncate"
            style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--highlight)' }}
            title={displayTitle}
          >
            {displayTitle}
          </div>
          {plan.heading && (
            <div className="truncate" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              {plan.title}
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      <div style={{ display: 'flex', gap: 'var(--space-1)', flexWrap: 'wrap', marginBottom: 'var(--space-2)' }}>
        {plan.project && (
          <span className="win-badge win-badge-primary">
            {plan.project.projectName}
          </span>
        )}
        {plan.isAgentPlan && (
          <span className="win-badge win-badge-warning">
            Agent
          </span>
        )}
        {plan.childSlugs.length > 0 && (
          <span className="win-badge win-badge-secondary">
            +{plan.childSlugs.length} sub-plan{plan.childSlugs.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Preview */}
      <div style={{
        fontSize: 'var(--text-xs)',
        color: 'var(--text-secondary)',
        lineHeight: 1.4,
        marginBottom: 'var(--space-2)',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {plan.preview || 'No preview available'}
      </div>

      {/* Sections */}
      {plan.sections.length > 0 && (
        <div style={{ display: 'flex', gap: 'var(--space-1)', flexWrap: 'wrap', marginBottom: 'var(--space-2)' }}>
          {plan.sections.slice(0, 4).map(s => (
            <span
              key={s}
              style={{
                fontSize: 10,
                padding: '0 4px',
                background: 'var(--surface-dark)',
                color: 'var(--text-secondary)',
              }}
            >
              {s}
            </span>
          ))}
          {plan.sections.length > 4 && (
            <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
              +{plan.sections.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 'var(--text-xs)',
        color: 'var(--text-secondary)',
        borderTop: '1px solid var(--border-dark)',
        paddingTop: 'var(--space-1)',
        marginTop: 'auto',
      }}>
        <span>{relativeDate(plan.modifiedAt)}</span>
        <span>{formatBytes(plan.sizeBytes)} &middot; {plan.lineCount} lines</span>
      </div>
    </div>
  )
}
