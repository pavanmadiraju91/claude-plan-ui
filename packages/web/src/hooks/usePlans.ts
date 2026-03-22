import { useQuery } from '@tanstack/react-query'
import { fetchPlans } from '../lib/api.ts'

export function usePlans(params?: {
  search?: string
  project?: string
  sort?: string
  type?: string
}) {
  return useQuery({
    queryKey: ['plans', params],
    queryFn: () => fetchPlans(params),
  })
}
