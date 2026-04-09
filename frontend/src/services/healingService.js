import api from './api'

export const healingService = {
  listEvents: (projectId, status) =>
    api.get(`/healing/events/${projectId}`, { params: { status } }),
  approveEvent: (eventId) => api.post(`/healing/approve/${eventId}`),
  rejectEvent: (eventId) => api.post(`/healing/reject/${eventId}`),
  getStats: (projectId) => api.get(`/healing/stats/${projectId}`),
}
