import { readdir, readFile, stat } from 'fs/promises'
import { join } from 'path'
import type { PlanSummary } from './types.js'

const AGENT_PLAN_REGEX = /^(.+)-agent-([a-f0-9]+)\.md$/
const HEADING_REGEX = /^#\s+(.+)$/m
const SECTION_REGEX = /^##\s+(.+)$/gm

function humanizeSlug(slug: string): string {
  return slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function stripMarkdown(text: string): string {
  return text
    .replace(/^#+\s+.*$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]+`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~|>]/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

export async function scanPlans(plansDir: string): Promise<PlanSummary[]> {
  const files = await readdir(plansDir)
  const mdFiles = files.filter(f => f.endsWith('.md'))

  const plans: PlanSummary[] = []

  for (const filename of mdFiles) {
    const filepath = join(plansDir, filename)
    const [content, stats] = await Promise.all([
      readFile(filepath, 'utf-8'),
      stat(filepath),
    ])

    const slug = filename.replace(/\.md$/, '')
    const agentMatch = filename.match(AGENT_PLAN_REGEX)
    const headingMatch = content.match(HEADING_REGEX)
    const sections: string[] = []
    let m: RegExpExecArray | null
    while ((m = SECTION_REGEX.exec(content)) !== null) {
      sections.push(m[1])
    }

    const stripped = stripMarkdown(content)

    plans.push({
      slug,
      filename,
      title: humanizeSlug(slug),
      heading: headingMatch ? headingMatch[1].trim() : null,
      sizeBytes: stats.size,
      lineCount: content.split('\n').length,
      createdAt: stats.birthtime.toISOString(),
      modifiedAt: stats.mtime.toISOString(),
      preview: stripped.slice(0, 200),
      sections,
      isAgentPlan: !!agentMatch,
      parentSlug: agentMatch ? agentMatch[1] : null,
      agentId: agentMatch ? agentMatch[2] : null,
      childSlugs: [],
      project: null,
      session: null,
    })
  }

  // Link agent plans to parents
  const slugMap = new Map(plans.map(p => [p.slug, p]))
  for (const plan of plans) {
    if (plan.parentSlug) {
      const parent = slugMap.get(plan.parentSlug)
      if (parent) {
        parent.childSlugs.push(plan.slug)
      }
    }
  }

  return plans
}

export async function readPlanContent(plansDir: string, slug: string): Promise<string | null> {
  const filepath = join(plansDir, `${slug}.md`)
  try {
    return await readFile(filepath, 'utf-8')
  } catch {
    return null
  }
}
