import axios from 'axios'

// Backend (Spring Boot) is reverse-proxied at /api in dev (see vite.config.js)
// and served behind the same origin / gateway in production.
export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15000
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('ikyamplan_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ikyamplan_token')
    }
    return Promise.reject(err)
  }
)
