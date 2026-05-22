import api from './client'
import type {
  ApiResponse,
  AdminDashboardOverview,
  AdminAnalytics,
  RFQ,
  SupplierProfile,
  PaginatedResponse,
} from '@/types'

// Admin API functions
export const adminApi = {
  /**
   * Get dashboard overview
   */
  getDashboardOverview: async (): Promise<ApiResponse<AdminDashboardOverview>> => {
    return api.get('/admin/dashboard')
  },

  /**
   * Get RFQ queue with filtering
   */
  getRFQQueue: async (filters?: {
    status?: string
    category?: string
    sortBy?: string
    page?: number
    limit?: number
  }): Promise<PaginatedResponse<RFQ>> => {
    return api.get('/admin/rfq-queue', { params: filters })
  },

  /**
   * Get RFQ details
   */
  getRFQDetails: async (rfqId: string): Promise<ApiResponse<RFQ>> => {
    return api.get(`/admin/rfq/${rfqId}`)
  },

  /**
   * Get available suppliers for RFQ assignment
   */
  getAvailableSuppliersForRFQ: async (rfqId: string): Promise<ApiResponse<SupplierProfile[]>> => {
    return api.get(`/admin/rfq/${rfqId}/available-suppliers`)
  },

  /**
   * Assign suppliers to RFQ
   */
  assignSuppliersToRFQ: async (
    rfqId: string,
    supplierIds: string[]
  ): Promise<ApiResponse<null>> => {
    return api.post(`/admin/rfq/${rfqId}/assign-suppliers`, { supplierIds })
  },

  /**
   * Update RFQ status
   */
  updateRFQStatus: async (rfqId: string, status: string): Promise<ApiResponse<RFQ>> => {
    return api.patch(`/admin/rfq/${rfqId}/status`, { status })
  },

  /**
   * Get supplier list with pagination
   */
  getSupplierList: async (filters?: {
    status?: string
    page?: number
    limit?: number
  }): Promise<PaginatedResponse<SupplierProfile & { totalQuotes: number; selectedQuotes: number }>> => {
    return api.get('/admin/suppliers', { params: filters })
  },

  /**
   * Get supplier details
   */
  getSupplierDetails: async (supplierId: string): Promise<ApiResponse<SupplierProfile>> => {
    return api.get(`/admin/suppliers/${supplierId}`)
  },

  /**
   * Approve supplier
   */
  approveSupplier: async (supplierId: string): Promise<ApiResponse<SupplierProfile>> => {
    return api.post(`/admin/suppliers/${supplierId}/approve`)
  },

  /**
   * Reject supplier
   */
  rejectSupplier: async (supplierId: string, reason?: string): Promise<ApiResponse<SupplierProfile>> => {
    return api.post(`/admin/suppliers/${supplierId}/reject`, { reason })
  },

  /**
   * Suspend supplier
   */
  suspendSupplier: async (supplierId: string, reason?: string): Promise<ApiResponse<SupplierProfile>> => {
    return api.post(`/admin/suppliers/${supplierId}/suspend`, { reason })
  },

  /**
   * Get analytics
   */
  getAnalytics: async (period?: 'daily' | 'weekly' | 'monthly'): Promise<ApiResponse<AdminAnalytics>> => {
    return api.get('/admin/analytics', { params: { period } })
  },

  /**
   * Get category list
   */
  getCategories: async (): Promise<ApiResponse<string[]>> => {
    return api.get('/admin/categories')
  },

  /**
   * Export data (placeholder)
   */
  exportData: async (type: 'rfqs' | 'suppliers' | 'quotes'): Promise<Blob> => {
    return api.get(`/admin/export/${type}`, { responseType: 'blob' })
  },
}

export default adminApi
