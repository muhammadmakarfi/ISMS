import { queryClient } from './queryClient';

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

class AuthManager {
  private static instance: AuthManager;
  private state: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
  };
  private listeners: Array<(state: AuthState) => void> = [];

  constructor() {
    this.loadFromStorage();
  }

  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager();
    }
    return AuthManager.instance;
  }

  private loadFromStorage() {
    try {
      const token = localStorage.getItem('auth_token');
      const user = localStorage.getItem('auth_user');
      
      if (token && user) {
        this.state = {
          token,
          user: JSON.parse(user),
          isAuthenticated: true,
        };
      }
    } catch (error) {
      console.error('Error loading auth state from storage:', error);
      this.clearStorage();
    }
  }

  private saveToStorage() {
    if (this.state.token && this.state.user) {
      localStorage.setItem('auth_token', this.state.token);
      localStorage.setItem('auth_user', JSON.stringify(this.state.user));
    } else {
      this.clearStorage();
    }
  }

  private clearStorage() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.state));
  }

  subscribe(listener: (state: AuthState) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  getState(): AuthState {
    return { ...this.state };
  }

  login(token: string, user: User) {
    this.state = {
      token,
      user,
      isAuthenticated: true,
    };
    this.saveToStorage();
    this.notifyListeners();
  }

  logout() {
    this.state = {
      token: null,
      user: null,
      isAuthenticated: false,
    };
    this.clearStorage();
    queryClient.clear();
    this.notifyListeners();
  }

  getToken(): string | null {
    return this.state.token;
  }

  getUser(): User | null {
    return this.state.user;
  }

  isAuthenticated(): boolean {
    return this.state.isAuthenticated;
  }

  hasRole(roles: string[]): boolean {
    return this.state.user ? roles.includes(this.state.user.role) : false;
  }
}

export const authManager = AuthManager.getInstance();
