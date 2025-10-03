"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface User {
  id: string
  username: string
  email: string
  role: "admin" | "security_officer" | "staff" | "auditor"
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

interface AuthContextType extends AuthState {
  login: (token: string, user: User) => void
  logout: () => void
  hasRole: (roles: string[]) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

class AuthManager {
  private static instance: AuthManager
  private state: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
  }
  private listeners: Array<(state: AuthState) => void> = []

  constructor() {
    if (typeof window !== "undefined") {
      this.loadFromStorage()
    }
  }

  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager()
    }
    return AuthManager.instance
  }

  private loadFromStorage() {
    try {
      const token = localStorage.getItem("infosec_auth_token")
      const user = localStorage.getItem("infosec_auth_user")

      if (token && user) {
        this.state = {
          token,
          user: JSON.parse(user),
          isAuthenticated: true,
        }
      }
    } catch (error) {
      console.error("Error loading auth state from storage:", error)
      this.clearStorage()
    }
  }

  private saveToStorage() {
    if (typeof window !== "undefined") {
      if (this.state.token && this.state.user) {
        localStorage.setItem("infosec_auth_token", this.state.token)
        localStorage.setItem("infosec_auth_user", JSON.stringify(this.state.user))
      } else {
        this.clearStorage()
      }
    }
  }

  private clearStorage() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("infosec_auth_token")
      localStorage.removeItem("infosec_auth_user")
    }
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.state))
  }

  subscribe(listener: (state: AuthState) => void) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  getState(): AuthState {
    return { ...this.state }
  }

  login(token: string, user: User) {
    this.state = {
      token,
      user,
      isAuthenticated: true,
    }
    this.saveToStorage()
    this.notifyListeners()
  }

  logout() {
    this.state = {
      token: null,
      user: null,
      isAuthenticated: false,
    }
    this.clearStorage()
    this.notifyListeners()
  }

  hasRole(roles: string[]): boolean {
    return this.state.user ? roles.includes(this.state.user.role) : false
  }
}

const authManager = AuthManager.getInstance()

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(() => authManager.getState())

  useEffect(() => {
    const unsubscribe = authManager.subscribe(setAuthState)
    return unsubscribe
  }, [])

  const contextValue: AuthContextType = {
    ...authState,
    login: authManager.login.bind(authManager),
    logout: authManager.logout.bind(authManager),
    hasRole: authManager.hasRole.bind(authManager),
  }

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
