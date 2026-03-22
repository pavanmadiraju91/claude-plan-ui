import type { PlanSummary } from '../types.js'
import type { SlugMapping } from './session-linker.js'

export function enrichPlans(
  plans: PlanSummary[],
  slugMap: Map<string, SlugMapping>,
): PlanSummary[] {
  return plans.map(plan => {
    const mapping = slugMap.get(plan.slug)
    if (mapping) {
      return {
        ...plan,
        project: mapping.project,
        session: mapping.session,
      }
    }

    // For agent plans, try parent's project
    if (plan.parentSlug) {
      const parentMapping = slugMap.get(plan.parentSlug)
      if (parentMapping) {
        return {
          ...plan,
          project: parentMapping.project,
          session: parentMapping.session,
        }
      }
    }

    return plan
  })
}
