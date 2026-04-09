import { useState } from 'react'
import { testGeneratorService } from '../services/testGeneratorService'
import useTestStore from '../store/testStore'
import toast from 'react-hot-toast'

export function useTestGenerator() {
  const [loading, setLoading] = useState(false)
  const [demoMode, setDemoMode] = useState(false)
  const { addTestCase } = useTestStore()

  const generate = async (payload) => {
    setLoading(true)
    try {
      const { data } = await testGeneratorService.generateFromText(payload)
      data.test_cases?.forEach((tc) => addTestCase(tc))
      if (data.mode === 'demo') {
        setDemoMode(true)
        toast('Generated in Demo Mode — no API key required', { icon: '🤖', duration: 4000 })
      } else {
        toast.success(`Generated ${data.count} test case${data.count !== 1 ? 's' : ''} with AI!`)
      }
      return data.test_cases || []
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || ''
      const isApiKeyError = /api.?key|authentication|unauthorized|quota|rate.?limit/i.test(detail)
      if (isApiKeyError) {
        setDemoMode(true)
        toast('API key unavailable — switched to Demo Mode', { icon: '⚡', duration: 4000 })
      } else {
        toast.error('Generation failed: ' + detail)
      }
      return []
    } finally {
      setLoading(false)
    }
  }

  return { generate, loading, demoMode, setDemoMode }
}
