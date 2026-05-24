import request from '../request'
import type { LoginParams, LoginResponse, RegisterParams, UserProfile } from '../types/user'

export function registerUser(data: RegisterParams) {
  return request.post<RegisterParams, UserProfile>('/user/register', data)
}

export function loginUser(data: LoginParams) {
  return request.post<LoginParams, LoginResponse>('/user/login', data)
}
