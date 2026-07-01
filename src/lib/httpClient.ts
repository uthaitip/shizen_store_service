import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import { useLoadingStore } from '../store/loadingStore'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
})

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  useLoadingStore.getState().show()
  return config
})

http.interceptors.response.use(
  (res) => {
    useLoadingStore.getState().hide()
    return res
  },
  (error) => {
    useLoadingStore.getState().hide()
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(error)
  }
)

export default http
