import { formatDistanceToNow } from 'date-fns'

export function humanizeSlug(slug: string): string {
  return slug
    .replace(/-agent-[a-f0-9]+$/, '')
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function relativeDate(iso: string): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true })
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
