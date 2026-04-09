export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export const formatRelative = (date) => {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export const formatDuration = (ms) => {
  if (!ms) return '—'
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  const mins = Math.floor(ms / 60000)
  const secs = Math.floor((ms % 60000) / 1000)
  return `${mins}m ${secs}s`
}

export const formatPercent = (value, decimals = 1) =>
  `${(value * 100).toFixed(decimals)}%`

export const formatScore = (score) => {
  if (score >= 0.6) return { label: 'Highly Flaky', color: '#ff453a' }
  if (score >= 0.3) return { label: 'Flaky', color: '#ffd60a' }
  if (score >= 0.1) return { label: 'Slightly Flaky', color: '#ff9f0a' }
  return { label: 'Stable', color: '#30d158' }
}
