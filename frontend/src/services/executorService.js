import api from './api'

export const executorService = {
  startRun: (data) => api.post('/executor/run', data),
  getRunStatus: (runId) => api.get(`/executor/runs/${runId}`),
  cancelRun: (runId) => api.post(`/executor/cancel/${runId}`),
  listRuns: (projectId, limit = 20) =>
    api.get('/executor/runs', { params: { project_id: projectId, limit } }),
}

export const createExecutorWebSocket = (runId) => {
  const wsBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api')
    .replace('https://', 'wss://')
    .replace('http://', 'ws://')
  return new WebSocket(`${wsBase}/executor/ws/${runId}`)
}
