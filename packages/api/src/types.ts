export interface PlanSummary {
  slug: string
  filename: string
  title: string
  heading: string | null
  sizeBytes: number
  lineCount: number
  createdAt: string
  modifiedAt: string
  preview: string
  sections: string[]
  isAgentPlan: boolean
  parentSlug: string | null
  agentId: string | null
  childSlugs: string[]
  project: ProjectContext | null
  session: SessionRef | null
}

export interface PlanDetail extends PlanSummary {
  content: string
  relatedPlans: PlanSummary[]
}

export interface ProjectContext {
  encodedPath: string
  decodedPath: string
  projectName: string
  description: string | null
}

export interface SessionRef {
  sessionId: string
  timestamp: string
  gitBranch: string | null
  permissionMode: string | null
  cwd: string
}

export interface PlansResponse {
  plans: PlanSummary[]
  total: number
  projects: string[]
  claudeHome: string
}

export interface HealthResponse {
  status: 'ok' | 'error'
  claudeHome: string
  planCount: number
  projectCount: number
}
