import { readdir, readFile } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { createReadStream } from 'fs'
import { createInterface } from 'readline'
import type { ProjectContext, SessionRef } from '../types.js'

export interface SlugMapping {
  slug: string
  project: ProjectContext
  session: SessionRef
}

function projectFromCwd(cwd: string, encodedDir: string): ProjectContext {
  // Use the actual cwd from the session — this is the real project path
  const parts = cwd.split('/')
  const projectName = parts[parts.length - 1] || parts[parts.length - 2] || 'Unknown'

  return {
    encodedPath: encodedDir,
    decodedPath: cwd,
    projectName,
    description: null,
  }
}

function projectFromEncoded(encoded: string): ProjectContext {
  // Fallback: try to extract project name from encoded dir name
  // Take everything after the last recognizable prefix (Repos-, Documents-, etc.)
  const reposIdx = encoded.lastIndexOf('-Repos-')
  const docsIdx = encoded.lastIndexOf('-Documents-')

  let projectName: string
  if (reposIdx !== -1) {
    projectName = encoded.slice(reposIdx + 7) // after "-Repos-"
  } else if (docsIdx !== -1) {
    projectName = encoded.slice(docsIdx + 11) // after "-Documents-"
  } else {
    // Just take the last segment after the last dash
    const parts = encoded.split('-')
    projectName = parts[parts.length - 1] || 'Unknown'
  }

  return {
    encodedPath: encoded,
    decodedPath: '',
    projectName,
    description: null,
  }
}

async function scanJsonlForSlug(filepath: string): Promise<{ slug: string; session: Omit<SessionRef, 'sessionId'> } | null> {
  return new Promise((resolve) => {
    const rl = createInterface({
      input: createReadStream(filepath, { encoding: 'utf-8' }),
      crlfDelay: Infinity,
    })

    let found = false
    let linesRead = 0

    rl.on('line', (line) => {
      linesRead++
      // Only scan first 50 lines for performance
      if (linesRead > 50 || found) {
        rl.close()
        return
      }

      try {
        const data = JSON.parse(line)
        if (data.slug) {
          found = true
          resolve({
            slug: data.slug,
            session: {
              timestamp: data.timestamp || '',
              gitBranch: data.gitBranch || null,
              permissionMode: data.permissionMode || null,
              cwd: data.cwd || '',
            },
          })
          rl.close()
        }
      } catch {
        // Skip non-JSON lines
      }
    })

    rl.on('close', () => {
      if (!found) resolve(null)
    })

    rl.on('error', () => resolve(null))
  })
}

export async function linkSessions(projectsDir: string): Promise<Map<string, SlugMapping>> {
  const slugMap = new Map<string, SlugMapping>()

  if (!existsSync(projectsDir)) return slugMap

  const projectDirs = await readdir(projectsDir)

  for (const projectDir of projectDirs) {
    const projectPath = join(projectsDir, projectDir)

    let files: string[]
    try {
      files = await readdir(projectPath)
    } catch {
      continue
    }

    const jsonlFiles = files.filter(f => f.endsWith('.jsonl'))

    for (const jsonlFile of jsonlFiles) {
      const sessionId = jsonlFile.replace(/\.jsonl$/, '')
      const filepath = join(projectPath, jsonlFile)
      const result = await scanJsonlForSlug(filepath)

      if (result && !slugMap.has(result.slug)) {
        // Use cwd from session for accurate project detection
        const project = result.session.cwd
          ? projectFromCwd(result.session.cwd, projectDir)
          : projectFromEncoded(projectDir)

        // Try to read CLAUDE.md for project description
        if (project.decodedPath && existsSync(join(project.decodedPath, 'CLAUDE.md'))) {
          try {
            const claudeMd = await readFile(join(project.decodedPath, 'CLAUDE.md'), 'utf-8')
            const firstParagraph = claudeMd.split('\n\n')[0]?.replace(/^#.*\n/, '').trim()
            if (firstParagraph) {
              project.description = firstParagraph.slice(0, 200)
            }
          } catch {
            // Skip if can't read
          }
        }

        slugMap.set(result.slug, {
          slug: result.slug,
          project,
          session: {
            sessionId,
            ...result.session,
          },
        })
      }
    }
  }

  return slugMap
}
