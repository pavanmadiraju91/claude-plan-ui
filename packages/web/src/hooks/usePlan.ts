import { useQuery } from '@tanstack/react-query'
import { fetchPlan } from '../lib/api.ts'

export function usePlan(slug: string) {
  return useQuery({
    queryKey: ['plan', slug],
    queryFn: () => fetchPlan(slug),
    enabled: !!slug,
  })
}
