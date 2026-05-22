import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { authApi } from '@/lib/api/auth'
import { useAuthStore } from '@/stores/auth-store'
import type { LoginFormData, User, UserRole } from '@/types'

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  user: () => [...authKeys.all, 'user'] as const,
}

// Login mutation
export function useLogin() {
  const router = useRouter()
  const login = useAuthStore((state) => state.login)
  const setLoading = useAuthStore((state) => state.setLoading)
  const setError = useAuthStore((state) => state.setError)

  return useMutation({
    mutationFn: (data: LoginFormData) => authApi.login(data),
    onMutate: () => {
      setLoading(true)
      setError(null)
    },
    onSuccess: (response) => {
      const { user, accessToken, refreshToken } = response.data
      login(user, accessToken, refreshToken)
      
      // Also store tokens in localStorage for the API client interceptor
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      toast.success('Login successful', {
        description: `Welcome back!`,
      })

      // Redirect based on role
      const redirectPath = getRedirectPath(user.role)
      router.push(redirectPath)
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Login failed. Please try again.'
      setError(message)
      toast.error('Login failed', { description: message })
    },
    onSettled: () => {
      setLoading(false)
    },
  })
}

// Register mutation
export function useRegister() {
  const router = useRouter()
  const setLoading = useAuthStore((state) => state.setLoading)
  const setError = useAuthStore((state) => state.setError)

  return useMutation({
    mutationFn: (data: { email: string; password: string; role: 'BUYER' | 'SUPPLIER' }) =>
      authApi.register(data),
    onMutate: () => {
      setLoading(true)
      setError(null)
    },
    onSuccess: (response) => {
      toast.success('Registration successful', {
        description: 'Please check your email to verify your account.',
      })
      router.push('/login?registered=true')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Registration failed. Please try again.'
      setError(message)
      toast.error('Registration failed', { description: message })
    },
    onSettled: () => {
      setLoading(false)
    },
  })
}

// Forgot password mutation
export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authApi.forgotPassword({ email }),
    onSuccess: () => {
      toast.success('Reset link sent', {
        description: 'Check your email for password reset instructions.',
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to send reset link.'
      toast.error('Request failed', { description: message })
    },
  })
}

// Reset password mutation
export function useResetPassword() {
  const router = useRouter()

  return useMutation({
    mutationFn: (data: { token: string; newPassword: string }) =>
      authApi.resetPassword(data),
    onSuccess: () => {
      toast.success('Password reset successful', {
        description: 'You can now login with your new password.',
      })
      router.push('/login?reset=true')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to reset password.'
      toast.error('Reset failed', { description: message })
    },
  })
}

// Verify email mutation
export function useVerifyEmail() {
  return useMutation({
    mutationFn: (userId: string) => authApi.verifyEmail(userId),
    onSuccess: () => {
      toast.success('Email verified', {
        description: 'Your email has been verified successfully.',
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Email verification failed.'
      toast.error('Verification failed', { description: message })
    },
  })
}

// Logout hook
export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const logout = useAuthStore((state) => state.logout)

  return () => {
    // Clear tokens
    authApi.logout()
    
    // Clear store
    logout()
    
    // Clear all queries
    queryClient.clear()

    toast.success('Logged out successfully')
    router.push('/login')
  }
}

// Helper function to determine redirect path based on role
function getRedirectPath(role: UserRole): string {
  switch (role) {
    case 'BUYER':
      return '/buyer'
    case 'SUPPLIER':
      return '/supplier'
    case 'ADMIN':
      return '/admin'
    default:
      return '/login'
  }
}

// Hook to check if user is authenticated and redirect if not
export function useRequireAuth(allowedRoles?: UserRole[]) {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()

  if (typeof window !== 'undefined') {
    if (!isAuthenticated) {
      router.push('/login')
      return null
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
      const redirectPath = getRedirectPath(user.role)
      router.push(redirectPath)
      return null
    }
  }

  return user
}
