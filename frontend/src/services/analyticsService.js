import api from './api'

export const analyticsService = {
  analyzeFlaky: (projectId) => api.get(`/flaky/analyze/${projectId}`),
  listFlakyTests: (projectId, minScore = 0) =>
    api.get(`/flaky/list/${projectId}`, { params: { min_score: minScore } }),
  quarantineTest: (testId) => api.post(`/flaky/quarantine/${testId}`),
  unquarantineTest: (testId) => api.post(`/flaky/unquarantine/${testId}`),
  getPredictions: (projectId) => api.get(`/predictions/${projectId}`),
  refreshPredictions: (projectId) =>
    api.post('/predictions/refresh', null, { params: { project_id: projectId } }),
  getReportSummary: (projectId, days = 30) =>
    api.get(`/reports/summary/${projectId}`, { params: { days } }),
  exportReport: (runId, format = 'json') =>
    api.get(`/reports/export/${runId}`, { params: { format } }),
}
