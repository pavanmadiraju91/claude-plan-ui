# Claude Plan Viewer

A local web app that scans your Claude Code plan files and displays them in a Windows 95 Explorer-style interface.

Plans are stored at `~/.claude/plans/` as markdown files. This tool reads them, cross-references session data to figure out which project each plan belongs to, and gives you a browsable UI with search, filtering, and full markdown rendering.

## Quick Start

```bash
git clone https://github.com/pavanmadiraju91/claude-plan-ui.git
cd claude-plan-ui
pnpm install
pnpm dev
```

Opens at http://localhost:5173

## What It Does

- Scans `~/.claude/plans/` (auto-detected, works on any machine)
- Links each plan to its project by reading session transcripts from `~/.claude/projects/`
- Extracts titles, sections, dates, sizes, git branches from plan content and session metadata
- Reads `CLAUDE.md` files for project descriptions
- Auto-backs up all plans on first run
- No data leaves your machine - everything runs locally

## Features

**Explorer View (Dashboard)**
- Left sidebar with project folder tree
- Details list view with sortable columns (Name, Date, Project, Type, Size)
- Large Icons view toggle
- Search across plan names, content, and projects
- Filter by project or plan type (main vs agent sub-plans)

**Document View (Plan Detail)**
- Full markdown rendering with syntax highlighting
- Properties sidebar (project, path, description, file info, git branch, sections)
- Links to related agent sub-plans or parent plans
- Toolbar navigation between plans

**Backup**
- Auto-backs up all plans to `backups/` on first launch
- Manual backup via API: `POST /api/plans/meta/backup`

## Architecture

```
packages/
  api/     Express server (port 3001) - reads ~/.claude/ filesystem
  web/     Vite + React SPA (port 5173) - Win95 Explorer UI
```

The API server auto-detects your Claude home directory:
1. Checks `CLAUDE_HOME` env var
2. Falls back to `~/.claude/` via `os.homedir()`

Nothing is hardcoded to any specific user or path.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/plans` | List all plans (supports `?search=`, `?project=`, `?sort=`, `?type=`) |
| GET | `/api/plans/:slug` | Full plan detail with content and related plans |
| GET | `/api/health` | Server status and detected paths |
| POST | `/api/plans/meta/backup` | Snapshot all plans to local `backups/` directory |

## Tech Stack

- Vite + React 18 + TypeScript
- Express + TypeScript
- pnpm workspaces
- react-markdown + remark-gfm
- @tanstack/react-query
- react-router-dom
- Silkscreen + JetBrains Mono fonts
- Custom Win95 CSS (no Tailwind)

## Privacy

This tool only reads files from your local `~/.claude/` directory. No data is sent anywhere. Backups are stored locally in the project's `backups/` folder (gitignored). The repo contains only source code - no plan content.
