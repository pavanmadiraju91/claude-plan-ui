import express from 'express'
import cors from 'cors'
import { copyFile, mkdir, readdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { resolveConfig } from './config.js'
import { createPlansRouter } from './routes/plans.js'
import type { HealthResponse } from './types.js'
import { scanPlans } from './services/plan-scanner.js'

const config = resolveConfig()
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Auto-backup on startup (only if no backup exists yet)
async function autoBackup() {
  const backupsDir = join(process.cwd(), 'backups')
  if (existsSync(backupsDir)) return // Already backed up before

  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
    const backupDir = join(backupsDir, timestamp)
    await mkdir(backupDir, { recursive: true })

    const files = await readdir(config.plansDir)
    const mdFiles = files.filter(f => f.endsWith('.md'))

    for (const file of mdFiles) {
      await copyFile(join(config.plansDir, file), join(backupDir, file))
    }
    console.log(`  Auto-backed up ${mdFiles.length} plans to backups/${timestamp}`)
  } catch (err) {
    console.error('Auto-backup failed:', err)
  }
}


// Health endpoint
app.get('/api/health', async (_req, res) => {
  try {
    const plans = await scanPlans(config.plansDir)
    const response: HealthResponse = {
      status: 'ok',
      claudeHome: config.claudeHome,
      planCount: plans.length,
      projectCount: 0,
    }
    res.json(response)
  } catch {
    res.status(500).json({ status: 'error', claudeHome: config.claudeHome, planCount: 0, projectCount: 0 })
  }
})

// Plans routes
app.use('/api/plans', createPlansRouter(config))

app.listen(PORT, async () => {
  console.log(``)
  console.log(`  Claude Plan Viewer API`)
  console.log(`  ~~~~~~~~~~~~~~~~~~~~~~`)
  console.log(`  Scanning: ${config.claudeHome}`)
  console.log(`  Server:   http://localhost:${PORT}`)
  await autoBackup()
  console.log(``)
})
