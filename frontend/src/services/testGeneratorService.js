import api from './api'

export const testGeneratorService = {
  generateFromText: (data) => api.post('/generator/from-requirements', data),
  listTestCases: (projectId, status) =>
    api.get(`/generator/test-cases/${projectId}`, { params: { status } }),
  getTestCode: (testId) => api.get(`/generator/test-cases/${testId}/code`),
  deleteTestCase: (testId) => api.delete(`/generator/test-cases/${testId}`),
}
