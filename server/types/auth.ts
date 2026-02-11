export interface RegisterInput {
  name: string
  username: string
  password: string
  role: 'admin' | 'manager' | 'tenant'
}

export interface LoginInput {
  username: string
  password: string
}

export interface AuthResponse {
  success: boolean
  message: string
  token?: string
  user?: {
    id: string
    name: string
    username: string
    role: 'admin' | 'manager'
  }
}
