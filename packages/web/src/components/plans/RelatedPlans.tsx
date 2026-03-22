import { useNavigate } from 'react-router-dom'
import type { PlanSummary } from '../../types.ts'

interface RelatedPlansProps {
  plans: PlanSummary[]
  isParent: boolean
}

export function RelatedPlans({ plans, isParent }: RelatedPlansProps) {
  const navigate = useNavigate()

  return (
    <div style={{ padding: 'var(--space-3)', borderTop: '1px solid var(--border-dark)' }}>
      <div className="pixel-text" style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 'var(--space-2)', color: 'var(--primary-dark)' }}>
        {isParent ? 'Parent Plan' : 'Agent Sub-plans'}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
        {plans.map(p => (
          <button
            key={p.slug}
            className="win-btn"
            style={{
              textAlign: 'left',
              fontSize: 'var(--text-xs)',
              padding: 'var(--space-1) var(--space-2)',
              minWidth: 'auto',
            }}
            onClick={() => navigate(`/plan/${p.slug}`)}
          >
            <span>{p.isAgentPlan ? '\u{1F916}' : '\u{1F4CB}'}</span>{' '}
            {p.heading || p.title}
          </button>
        ))}
      </div>
    </div>
  )
}
