export const exportToPlaywright = (testCase) => {
  const steps = testCase.steps || []
  const stepCode = steps.map((step) => {
    if (step.action === 'navigate') return `  await page.goto('${step.target}');`
    if (step.action === 'click') return `  await page.click('${step.target}');`
    if (step.action === 'fill') return `  await page.fill('${step.target}', '${step.value || ''}');`
    if (step.action === 'assert') return `  await expect(page.locator('${step.target}')).toBeVisible();`
    if (step.action === 'wait') return `  await page.waitForTimeout(${step.value || 1000});`
    return `  // ${step.action}: ${step.target}`
  }).join('\n')

  return `import { test, expect } from '@playwright/test';

test('${testCase.title}', async ({ page }) => {
${stepCode}
});`
}

export const exportToCypress = (testCase) => {
  const steps = testCase.steps || []
  const stepCode = steps.map((step) => {
    if (step.action === 'navigate') return `    cy.visit('${step.target}');`
    if (step.action === 'click') return `    cy.get('${step.target}').click();`
    if (step.action === 'fill') return `    cy.get('${step.target}').type('${step.value || ''}');`
    if (step.action === 'assert') return `    cy.get('${step.target}').should('be.visible');`
    return `    // ${step.action}: ${step.target}`
  }).join('\n')

  return `describe('${testCase.title}', () => {
  it('should execute successfully', () => {
${stepCode}
  });
});`
}

export const downloadAsFile = (content, filename, type = 'text/plain') => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
