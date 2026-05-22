import api from './client'
import type {
  ApiResponse,
  SupplierProfile,
  SupplierStatistics,
  RFQ,
  Quote,
  SubmitQuoteFormData,
  PaginatedResponse,
} from '@/types'

// Supplier API functions
export const supplierApi = {
  /**
   * Get supplier profile
   */
  getProfile: async (userId: string): Promise<ApiResponse<SupplierProfile>> => {
    return api.get(`/supplier/profile/${userId}`)
  },

  /**
   * Create or update supplier profile
   */
  createOrUpdateProfile: async (
    userId: string,
    data: Partial<SupplierProfile>
  ): Promise<ApiResponse<SupplierProfile>> => {
    return api.post(`/supplier/profile/${userId}`, data)
  },

  /**
   * Get supplier statistics
   */
  getStatistics: async (userId: string): Promise<ApiResponse<SupplierStatistics>> => {
    return api.get(`/supplier/statistics/${userId}`)
  },

  /**
   * Get available RFQs for supplier
   */
  getAvailableRFQs: async (
    supplierId: string,
    filters?: {
      category?: string
      minQty?: number
      maxQty?: number
    }
  ): Promise<ApiResponse<RFQ[]>> => {
    return api.get(`/supplier/rfq/available`, {
      params: { supplierId, ...filters },
    })
  },

  /**
   * Get RFQ details
   */
  getRFQDetails: async (rfqId: string, supplierId: string): Promise<ApiResponse<RFQ>> => {
    return api.get(`/supplier/rfq/${rfqId}`, { params: { supplierId } })
  },

  /**
   * Submit quote for RFQ
   */
  submitQuote: async (
    supplierId: string,
    rfqId: string,
    data: SubmitQuoteFormData
  ): Promise<ApiResponse<Quote>> => {
    return api.post(`/supplier/rfq/${rfqId}/quote`, { supplierId, ...data })
  },

  /**
   * Get supplier's quotes
   */
  getQuotes: async (supplierId: string): Promise<ApiResponse<Quote[]>> => {
    return api.get(`/supplier/quotes`, { params: { supplierId } })
  },

  /**
   * Get quote details
   */
  getQuoteDetails: async (quoteId: string, supplierId: string): Promise<ApiResponse<Quote>> => {
    return api.get(`/supplier/quotes/${quoteId}`, { params: { supplierId } })
  },

  /**
   * Update quote (if still in draft)
   */
  updateQuote: async (
    quoteId: string,
    data: Partial<SubmitQuoteFormData>
  ): Promise<ApiResponse<Quote>> => {
    return api.put(`/supplier/quotes/${quoteId}`, data)
  },

  /**
   * Get public supplier profile
   */
  getPublicProfile: async (supplierId: string): Promise<ApiResponse<SupplierProfile>> => {
    return api.get(`/supplier/public/${supplierId}`)
  },

  /**
   * Add certification
   */
  addCertification: async (
    supplierId: string,
    data: {
      certificationName: string
      certificationNo?: string
      issuedDate?: string
      expiryDate?: string
      documentUrl?: string
    }
  ): Promise<ApiResponse<null>> => {
    return api.post(`/supplier/${supplierId}/certifications`, data)
  },

  /**
   * Remove certification
   */
  removeCertification: async (supplierId: string, certificationId: string): Promise<ApiResponse<null>> => {
    return api.delete(`/supplier/${supplierId}/certifications/${certificationId}`)
  },
}

export default supplierApi
