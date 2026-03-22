import type { PlansResponse, PlanDetail } from '../types.ts'

const BASE = '/api'

export async function fetchPlans(params?: {
  search?: string
  project?: string
  sort?: string
  type?: string
  refresh?: boolean
}): Promise<PlansResponse> {
  const url = new URL(`${BASE}/plans`, window.location.origin)
  if (params?.search) url.searchParams.set('search', params.search)
  if (params?.project) url.searchParams.set('project', params.project)
  if (params?.sort) url.searchParams.set('sort', params.sort)
  if (params?.type) url.searchParams.set('type', params.type)
  if (params?.refresh) url.searchParams.set('refresh', 'true')
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error('Failed to fetch plans')
  return res.json()
}

export async function fetchPlan(slug: string): Promise<PlanDetail> {
  const res = await fetch(`${BASE}/plans/${slug}`)
  if (!res.ok) throw new Error('Plan not found')
  return res.json()
}
