import type { PlanDetail } from '../../types.ts'
import { relativeDate, formatBytes } from '../../lib/format.ts'

interface PlanMetaProps {
  plan: PlanDetail
}

export function PlanMeta({ plan }: PlanMetaProps) {
  return (
    <div style={{ padding: 'var(--space-3)' }}>
      <div className="pixel-text" style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 'var(--space-3)', color: 'var(--primary-dark)' }}>
        Properties
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--text-xs)' }}>
        {/* Project */}
        {plan.project && (
          <MetaRow label="Project" value={plan.project.projectName} />
        )}
        {plan.project?.decodedPath && (
          <MetaRow label="Path" value={plan.project.decodedPath} mono />
        )}
        {plan.project?.description && (
          <MetaRow label="Description" value={plan.project.description} />
        )}

        <MetaDivider />

        {/* File info */}
        <MetaRow label="File" value={plan.filename} mono />
        <MetaRow label="Size" value={`${formatBytes(plan.sizeBytes)} (${plan.lineCount} lines)`} />
        <MetaRow label="Modified" value={relativeDate(plan.modifiedAt)} />
        <MetaRow label="Created" value={relativeDate(plan.createdAt)} />

        {/* Session info */}
        {plan.session && (
          <>
            <MetaDivider />
            {plan.session.gitBranch && (
              <MetaRow label="Branch" value={plan.session.gitBranch} mono />
            )}
            {plan.session.permissionMode && (
              <MetaRow label="Mode" value={plan.session.permissionMode} />
            )}
          </>
        )}

        {/* Sections */}
        {plan.sections.length > 0 && (
          <>
            <MetaDivider />
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: 'var(--space-1)' }}>Sections</div>
              {plan.sections.map(s => (
                <div key={s} style={{ color: 'var(--text-secondary)', paddingLeft: 'var(--space-2)' }}>
                  {s}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Agent info */}
        {plan.isAgentPlan && plan.agentId && (
          <>
            <MetaDivider />
            <MetaRow label="Type" value="Agent Sub-plan" />
            <MetaRow label="Agent ID" value={plan.agentId} mono />
          </>
        )}

        {plan.childSlugs.length > 0 && (
          <>
            <MetaDivider />
            <MetaRow label="Sub-plans" value={`${plan.childSlugs.length} agent plan(s)`} />
          </>
        )}
      </div>
    </div>
  )
}

function MetaRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div style={{ fontWeight: 'bold', marginBottom: 1 }}>{label}</div>
      <div
        style={{
          color: 'var(--text-secondary)',
          fontFamily: mono ? 'var(--font-mono)' : undefined,
          fontSize: mono ? 'var(--text-xs)' : undefined,
          wordBreak: 'break-all',
        }}
      >
        {value}
      </div>
    </div>
  )
}

function MetaDivider() {
  return (
    <div style={{
      height: 2,
      background: 'var(--border-dark)',
      boxShadow: '0 1px 0 var(--border-lightest)',
      margin: 'var(--space-1) 0',
    }} />
  )
}
