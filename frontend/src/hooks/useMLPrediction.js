import { useState, useEffect } from 'react'
import { analyticsService } from '../services/analyticsService'

export function useMLPrediction(projectId) {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!projectId) return
    setLoading(true)
    analyticsService
      .getPredictions(projectId)
      .then(({ data }) => setPredictions(data.predictions || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [projectId])

  return { predictions, loading, error }
}
