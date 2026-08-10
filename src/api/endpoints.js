import { apiClient } from './client'

// Mirrors the API design table in the TDD (section 7).
export const Api = {
  login: (tenantId, username, password) =>
    apiClient.post('/auth/login', { tenantId, username, password }),

  dashboardSummary: () => apiClient.get('/dashboard/summary'),

  workCenters: {
    list: () => apiClient.get('/work-centers'),
    get: (id) => apiClient.get(`/work-centers/${id}`),
    create: (payload) => apiClient.post('/work-centers', payload)
  },

  orders: {
    list: (status) => apiClient.get('/orders', { params: status ? { status } : {} }),
    operations: (orderId) => apiClient.get(`/orders/${orderId}/operations`),
    syncNow: () => apiClient.post('/sync/run')
  },

  schedule: {
    get: (from, to, workCenter) =>
      apiClient.get('/schedule', { params: { from, to, workCenter } }),
    move: (blockId, body) => apiClient.post(`/schedule/${blockId}/move`, body),
    autoSchedule: (body) => apiClient.post('/schedule/auto-schedule', body),
    push: (blockId) => apiClient.post(`/schedule/${blockId}/push`)
  },

  rccp: (period, horizon, checkMode) =>
    apiClient.get('/rccp', { params: { period, horizon, checkMode } }),

  simulations: {
    create: (payload) => apiClient.post('/simulations', payload),
    commit: (id) => apiClient.post(`/simulations/${id}/commit`),
    discard: (id) => apiClient.delete(`/simulations/${id}`)
  },

  shopFloor: {
    queue: (operatorId) => apiClient.get(`/shopfloor/operators/${operatorId}/queue`),
    start: (blockId, operatorId) =>
      apiClient.post(`/shopfloor/schedule-blocks/${blockId}/start`, { operatorId }),
    pause: (logId, downtimeReasonCode) =>
      apiClient.post(`/shopfloor/operations/${logId}/pause`, { downtimeReasonCode }),
    resume: (logId) => apiClient.post(`/shopfloor/operations/${logId}/resume`),
    complete: (logId) => apiClient.post(`/shopfloor/operations/${logId}/complete`)
  }
}
