import api from './client'
import type {
  ApiResponse,
  LoginResponse,
  RegisterResponse,
  LoginFormData,
  User,
} from '@/types'

export interface RegisterData {
  email: string
  password: string
  role: 'BUYER' | 'SUPPLIER'
}

export interface ForgotPasswordData {
  email: string
}

export interface ResetPasswordData {
  token: string
  newPassword: string
}

// Auth API functions
export const authApi = {
  /**
   * Login user
   */
  login: async (data: LoginFormData): Promise<LoginResponse> => {
    return api.post<LoginResponse>('/auth/login', data)
  },

  /**
   * Register new user
   */
  register: async (data: RegisterData): Promise<RegisterResponse> => {
    return api.post<RegisterResponse>('/auth/register', data)
  },

  /**
   * Refresh access token
   */
  refreshToken: async (refreshToken: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> => {
    return api.post('/auth/refresh-token', { refreshToken })
  },

  /**
   * Request password reset
   */
  forgotPassword: async (data: ForgotPasswordData): Promise<ApiResponse<null>> => {
    return api.post('/auth/forgot-password', data)
  },

  /**
   * Reset password with token
   */
  resetPassword: async (data: ResetPasswordData): Promise<ApiResponse<null>> => {
    return api.post('/auth/reset-password', data)
  },

  /**
   * Verify email
   */
  verifyEmail: async (userId: string): Promise<ApiResponse<null>> => {
    return api.get(`/auth/verify-email/${userId}`)
  },

  /**
   * Get current user (if we add this endpoint)
   */
  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    return api.get('/auth/me')
  },

  /**
   * Logout user (client-side only for now)
   */
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    }
  },
}

export default authApi
