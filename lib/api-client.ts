"use client"

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export async function apiRequest<T = any>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  url: string,
  data?: any,
  options: RequestInit = {},
): Promise<T> {
  const config: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  }

  if (data && method !== "GET") {
    config.body = JSON.stringify(data)
  }

  // Add auth token if available
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("infosec_auth_token")
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      }
    }
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new ApiError(errorData.message || `HTTP ${response.status}`, response.status, errorData)
  }

  return response.json()
}

// Convenience methods
export const api = {
  get: <T = any>(url: string, options?: RequestInit) => apiRequest<T>("GET", url, undefined, options),

  post: <T = any>(url: string, data?: any, options?: RequestInit) => apiRequest<T>("POST", url, data, options),

  put: <T = any>(url: string, data?: any, options?: RequestInit) => apiRequest<T>("PUT", url, data, options),

  delete: <T = any>(url: string, options?: RequestInit) => apiRequest<T>("DELETE", url, undefined, options),
}
