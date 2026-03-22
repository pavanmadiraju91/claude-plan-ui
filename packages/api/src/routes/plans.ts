import { Router } from 'express'
import { copyFile, mkdir, readdir } from 'fs/promises'
import { join } from 'path'
import type { Config } from '../config.js'
import type { PlanSummary, PlanDetail, PlansResponse } from '../types.js'
import { scanPlans, readPlanContent } from '../services/plan-scanner.js'
import { linkSessions } from '../services/session-linker.js'
import { enrichPlans } from '../services/enricher.js'

export function createPlansRouter(config: Config) {
  const router = Router()

  let cachedPlans: PlanSummary[] | null = null
  let lastScan = 0

  async function getPlans(forceRefresh = false): Promise<PlanSummary[]> {
    const now = Date.now()
    if (cachedPlans && !forceRefresh && now - lastScan < 30_000) {
      return cachedPlans
    }

    console.log('Scanning plans...')
    const [rawPlans, slugMap] = await Promise.all([
      scanPlans(config.plansDir),
      linkSessions(config.projectsDir),
    ])

    cachedPlans = enrichPlans(rawPlans, slugMap)
    lastScan = now
    console.log(`Found ${cachedPlans.length} plans, linked ${slugMap.size} to projects`)
    return cachedPlans
  }

  // GET /api/plans
  router.get('/', async (req, res) => {
    try {
      const refresh = req.query.refresh === 'true'
      const plans = await getPlans(refresh)

      let filtered = [...plans]

      // Filter by search
      const search = (req.query.search as string || '').toLowerCase()
      if (search) {
        filtered = filtered.filter(p =>
          p.title.toLowerCase().includes(search) ||
          (p.heading && p.heading.toLowerCase().includes(search)) ||
          p.preview.toLowerCase().includes(search) ||
          (p.project?.projectName.toLowerCase().includes(search))
        )
      }

      // Filter by project
      const project = req.query.project as string
      if (project) {
        filtered = filtered.filter(p => p.project?.projectName === project)
      }

      // Filter by type
      const type = req.query.type as string
      if (type === 'main') filtered = filtered.filter(p => !p.isAgentPlan)
      if (type === 'agent') filtered = filtered.filter(p => p.isAgentPlan)

      // Sort
      const sort = req.query.sort as string || '-date'
      const desc = sort.startsWith('-')
      const field = desc ? sort.slice(1) : sort
      filtered.sort((a, b) => {
        let cmp = 0
        if (field === 'date') cmp = new Date(a.modifiedAt).getTime() - new Date(b.modifiedAt).getTime()
        else if (field === 'name') cmp = a.title.localeCompare(b.title)
        else if (field === 'size') cmp = a.sizeBytes - b.sizeBytes
        return desc ? -cmp : cmp
      })

      const projects = [...new Set(
        plans
          .map(p => p.project?.projectName)
          .filter((n): n is string => !!n)
      )].sort()

      const response: PlansResponse = {
        plans: filtered,
        total: filtered.length,
        projects,
        claudeHome: config.claudeHome,
      }

      res.json(response)
    } catch (err) {
      console.error('Error fetching plans:', err)
      res.status(500).json({ error: 'Failed to scan plans' })
    }
  })

  // GET /api/plans/:slug
  router.get('/:slug', async (req, res) => {
    try {
      const plans = await getPlans()
      const plan = plans.find(p => p.slug === req.params.slug)

      if (!plan) {
        res.status(404).json({ error: 'Plan not found' })
        return
      }

      const content = await readPlanContent(config.plansDir, plan.slug)
      if (!content) {
        res.status(404).json({ error: 'Plan file not found' })
        return
      }

      const relatedPlans = plan.isAgentPlan
        ? plans.filter(p => p.slug === plan.parentSlug)
        : plans.filter(p => plan.childSlugs.includes(p.slug))

      const detail: PlanDetail = {
        ...plan,
        content,
        relatedPlans,
      }

      res.json(detail)
    } catch (err) {
      console.error('Error fetching plan:', err)
      res.status(500).json({ error: 'Failed to read plan' })
    }
  })

  // GET /api/projects
  router.get('/meta/projects', async (_req, res) => {
    try {
      const plans = await getPlans()
      const projects = [...new Set(
        plans
          .map(p => p.project?.projectName)
          .filter((n): n is string => !!n)
      )].sort()
      res.json({ projects })
    } catch (err) {
      res.status(500).json({ error: 'Failed to list projects' })
    }
  })

  // POST /api/plans/backup — snapshot all plans to local backups/ dir
  router.post('/meta/backup', async (_req, res) => {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      const backupDir = join(process.cwd(), 'backups', timestamp)
      await mkdir(backupDir, { recursive: true })

      const files = await readdir(config.plansDir)
      const mdFiles = files.filter(f => f.endsWith('.md'))

      let copied = 0
      for (const file of mdFiles) {
        await copyFile(join(config.plansDir, file), join(backupDir, file))
        copied++
      }

      console.log(`Backed up ${copied} plans to ${backupDir}`)
      res.json({
        status: 'ok',
        backed_up: copied,
        path: backupDir,
        timestamp,
      })
    } catch (err) {
      console.error('Backup failed:', err)
      res.status(500).json({ error: 'Backup failed' })
    }
  })

  return router
}
