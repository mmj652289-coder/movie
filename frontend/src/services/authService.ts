import axios, { AxiosResponse } from "axios"

const API_BASE_URL = import.meta.env.DEV
  ? "http://localhost:8000/api/auth"
  : "/api/auth"

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  confirm_password: string
}

export interface UserResponse {
  id: string
  username: string
  is_admin: boolean
  created_at: string | null
  is_active: boolean
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: UserResponse
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
})

// 请求拦截器 —— 自动附加 token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器
api.interceptors.response.use(
  (response: AxiosResponse) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // token 过期或无效，清除登录状态
      localStorage.removeItem("auth_token")
      localStorage.removeItem("auth_user")
    }
    const message = error.response?.data?.detail || "服务器错误"
    return Promise.reject(new Error(message))
  }
)

export const authService = {
  /** 登录 */
  async login(data: LoginRequest): Promise<TokenResponse> {
    const res = await api.post("/login", data)
    const result = res as unknown as TokenResponse
    localStorage.setItem("auth_token", result.access_token)
    localStorage.setItem("auth_user", JSON.stringify(result.user))
    return result
  },

  /** 注册 */
  async register(data: RegisterRequest): Promise<TokenResponse> {
    const res = await api.post("/register", data)
    const result = res as unknown as TokenResponse
    localStorage.setItem("auth_token", result.access_token)
    localStorage.setItem("auth_user", JSON.stringify(result.user))
    return result
  },

  /** 获取当前用户 */
  async getMe(): Promise<UserResponse> {
    const res = await api.get("/me")
    const result = res as unknown as UserResponse
    localStorage.setItem("auth_user", JSON.stringify(result))
    return result
  },

  /** 退出登录 */
  logout() {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("auth_user")
  },

  /** 获取本地存储的 token */
  getToken(): string | null {
    return localStorage.getItem("auth_token")
  },

  /** 获取本地存储的用户信息 */
  getUser(): UserResponse | null {
    const raw = localStorage.getItem("auth_user")
    if (!raw) return null
    try {
      return JSON.parse(raw) as UserResponse
    } catch {
      return null
    }
  },

  /** 是否已登录 */
  isLoggedIn(): boolean {
    return !!localStorage.getItem("auth_token")
  },
}

export default authService
