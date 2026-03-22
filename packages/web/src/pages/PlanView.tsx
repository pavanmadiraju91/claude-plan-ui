import { useParams, useNavigate } from 'react-router-dom'
import { usePlan } from '../hooks/usePlan.ts'
import { PlanDetail } from '../components/plans/PlanDetail.tsx'
import { PlanMeta } from '../components/plans/PlanMeta.tsx'
import { RelatedPlans } from '../components/plans/RelatedPlans.tsx'
import { formatBytes } from '../lib/format.ts'

export function PlanView() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { data: plan, isLoading, error } = usePlan(slug || '')

  const planTitle = plan ? (plan.heading || plan.title) : 'Loading...'
  const projectName = plan?.project?.projectName || ''

  return (
    <div className="win-window" style={{ flex: 1 }}>
      {/* Title Bar — same style as Explorer */}
      <div className="win-titlebar">
        <span style={{ fontSize: 14 }}>&#128196;</span>
        <span className="win-titlebar-text">
          {planTitle}
        </span>
        <div className="win-titlebar-buttons">
          <button className="win-titlebar-btn">_</button>
          <button className="win-titlebar-btn">&#9633;</button>
          <button className="win-titlebar-btn" onClick={() => navigate('/')}>&times;</button>
        </div>
      </div>

      {/* Menu Bar — same as Explorer */}
      <div className="win-menubar">
        <span className="win-menu-item"><u>F</u>ile</span>
        <span className="win-menu-item"><u>E</u>dit</span>
        <span className="win-menu-item"><u>V</u>iew</span>
        <span className="win-menu-item"><u>H</u>elp</span>
      </div>

      {/* Toolbar — navigation buttons */}
      <div className="win-toolbar">
        <button className="win-btn win-btn-sm" onClick={() => navigate('/')}>
          &#9664; Back
        </button>
        <button className="win-btn win-btn-sm" onClick={() => navigate('/')} style={{ minWidth: 'auto' }}>
          &#127968;
        </button>
        <div className="win-toolbar-separator" />

        {plan?.project && (
          <button
            className="win-btn win-btn-sm"
            onClick={() => navigate(`/?project=${encodeURIComponent(projectName)}`)}
            style={{ minWidth: 'auto' }}
          >
            &#128193; {projectName}
          </button>
        )}

        {plan?.relatedPlans && plan.relatedPlans.length > 0 && (
          <>
            <div className="win-toolbar-separator" />
            {plan.relatedPlans.map(rp => (
              <button
                key={rp.slug}
                className="win-btn win-btn-sm"
                onClick={() => navigate(`/plan/${rp.slug}`)}
                style={{ minWidth: 'auto', fontSize: 'var(--text-xs)' }}
              >
                {rp.isAgentPlan ? '\u{1F916}' : '\u{1F4C4}'} {(rp.heading || rp.title).slice(0, 25)}...
              </button>
            ))}
          </>
        )}
      </div>

      {/* Address bar — same style as Explorer */}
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
          C:\\.claude\\plans{projectName ? `\\${projectName}` : ''}\\{slug}.md
        </div>
      </div>

      {/* Main area: properties sidebar + content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* === Left Sidebar: Properties Panel === */}
        {plan && (
          <div style={{
            width: 220,
            background: 'var(--surface)',
            borderRight: '1px solid var(--border-dark)',
            overflow: 'auto',
            boxShadow: 'inset -1px 0 var(--border-lightest)',
          }}>
            <PlanMeta plan={plan} />
            {plan.relatedPlans.length > 0 && (
              <RelatedPlans plans={plan.relatedPlans} isParent={plan.isAgentPlan} />
            )}
          </div>
        )}

        {/* === Right Content: Plan Document === */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {isLoading && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF' }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: 32 }}>&#9203;</span>
                <p className="pixel-text" style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
                  Opening {slug}.md...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFFFF' }}>
              <div className="win-window" style={{ width: 320 }}>
                <div className="win-titlebar">
                  <span className="win-titlebar-text">Error</span>
                </div>
                <div style={{ padding: 'var(--space-4)', display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 32 }}>&#10060;</span>
                  <div>
                    <p style={{ fontWeight: 'bold', marginBottom: 'var(--space-1)' }}>File not found</p>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                      Cannot open C:\\.claude\\plans\\{slug}.md
                    </p>
                  </div>
                </div>
                <div style={{ padding: 'var(--space-2) var(--space-4) var(--space-4)', display: 'flex', justifyContent: 'center' }}>
                  <button className="win-btn win-btn-primary" onClick={() => navigate('/')}>
                    OK
                  </button>
                </div>
              </div>
            </div>
          )}

          {plan && (
            <div style={{ flex: 1, overflow: 'auto' }}>
              <PlanDetail content={plan.content} />
            </div>
          )}
        </div>
      </div>

      {/* Status Bar — same style as Explorer */}
      <div className="win-statusbar">
        <span className="win-statusbar-panel">
          {plan?.filename || ''}
        </span>
        <span className="win-statusbar-panel">
          {plan ? `${plan.lineCount} lines` : ''}
        </span>
        <span className="win-statusbar-panel">
          {plan ? formatBytes(plan.sizeBytes) : ''}
        </span>
        <span className="win-statusbar-panel">
          {plan?.session?.gitBranch ? `Branch: ${plan.session.gitBranch}` : ''}
        </span>
      </div>
    </div>
  )
}
