export const parseTestSteps = (steps) => {
  if (!Array.isArray(steps)) return []
  return steps.map((step, i) => ({
    id: i + 1,
    action: step.action || 'unknown',
    target: step.target || '',
    value: step.value ?? null,
    assertion: step.assertion ?? null,
    description: buildStepDescription(step),
  }))
}

function buildStepDescription(step) {
  const { action, target, value, assertion } = step
  if (action === 'navigate') return `Navigate to ${target}`
  if (action === 'click') return `Click on ${target}`
  if (action === 'fill') return `Fill ${target} with "${value}"`
  if (action === 'assert') return `Assert ${target} ${assertion || 'is visible'}`
  if (action === 'wait') return `Wait ${value || 1000}ms`
  return `${action} → ${target}`
}

export const getTestTypeIcon = (type) => {
  const icons = {
    functional: '⚙️', e2e: '🔗', unit: '🔧',
    api: '🌐', visual: '👁️', performance: '⚡',
  }
  return icons[type] || '🧪'
}
