import axios from 'axios'
import { getToken } from '../utils/auth'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

request.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use((response) => {
  const rawContentType = response.headers['content-type']
  const contentType = Array.isArray(rawContentType) ? rawContentType.join(';') : String(rawContentType || '')
  if (!contentType.includes('application/json')) {
    return response.data
  }

  const payload = response.data as ApiResponse<unknown>
  if (payload.code !== 0) {
    return Promise.reject(new Error(payload.message || '服务暂时不可用'))
  }
  return payload.data
})

export default request
