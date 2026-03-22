import { homedir } from 'os'
import { join } from 'path'
import { existsSync } from 'fs'

export interface Config {
  claudeHome: string
  plansDir: string
  projectsDir: string
}

export function resolveConfig(): Config {
  const claudeHome = process.env.CLAUDE_HOME || join(homedir(), '.claude')

  if (!existsSync(claudeHome)) {
    console.error(`Claude home not found at: ${claudeHome}`)
    console.error('Set CLAUDE_HOME env var or ensure ~/.claude/ exists')
    process.exit(1)
  }

  const plansDir = join(claudeHome, 'plans')
  if (!existsSync(plansDir)) {
    console.error(`Plans directory not found at: ${plansDir}`)
    console.error('No plans to display. Use Claude Code to create plans first.')
    process.exit(1)
  }

  const projectsDir = join(claudeHome, 'projects')

  return { claudeHome, plansDir, projectsDir }
}
