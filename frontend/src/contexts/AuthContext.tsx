import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import authService, { UserResponse } from "../services/authService"

interface AuthContextType {
  user: UserResponse | null
  isLoggedIn: boolean
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoggedIn: false,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
})

export const useAuth = () => useContext(AuthContext)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // 启动时恢复登录状态
  useEffect(() => {
    const restoreSession = async () => {
      if (authService.isLoggedIn()) {
        try {
          const currentUser = await authService.getMe()
          setUser(currentUser)
        } catch {
          // token 无效，清除
          authService.logout()
          setUser(null)
        }
      }
      setIsLoading(false)
    }
    restoreSession()
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const result = await authService.login({ username, password })
    setUser(result.user)
  }, [])

  const register = useCallback(async (username: string, password: string) => {
    const result = await authService.register({ username, password, confirm_password: password })
    setUser(result.user)
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
