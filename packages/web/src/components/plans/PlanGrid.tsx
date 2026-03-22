import type { PlanSummary } from '../../types.ts'
import { PlanCard } from './PlanCard.tsx'

interface PlanGridProps {
  plans: PlanSummary[]
}

export function PlanGrid({ plans }: PlanGridProps) {
  return (
    <div className="win-card-grid">
      {plans.map(plan => (
        <PlanCard key={plan.slug} plan={plan} />
      ))}
    </div>
  )
}
