export interface UserProfile {
  id: number
  account: string
  nickname: string
  avatarUrl: string
}

export interface LoginResponse {
  token: string
  user: UserProfile
}

export interface LoginParams {
  account: string
  password: string
}

export interface RegisterParams extends LoginParams {
  nickname: string
}
