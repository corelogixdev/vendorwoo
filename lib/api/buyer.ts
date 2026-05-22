import api from './client'
import type {
  ApiResponse,
  BuyerProfile,
  BuyerStatistics,
  ProfileCompleteness,
  RFQ,
  PaginatedResponse,
  CreateRFQFormData,
  Order,
} from '@/types'

// Buyer API functions
export const buyerApi = {
  /**
   * Get buyer profile
   */
  getProfile: async (userId: string): Promise<ApiResponse<BuyerProfile>> => {
    return api.get(`/buyer/profile/${userId}`)
  },

  /**
   * Create buyer profile
   */
  createProfile: async (data: Partial<BuyerProfile>): Promise<ApiResponse<BuyerProfile>> => {
    return api.post('/buyer/profile', data)
  },

  /**
   * Update buyer profile
   */
  updateProfile: async (userId: string, data: Partial<BuyerProfile>): Promise<ApiResponse<BuyerProfile>> => {
    return api.put(`/buyer/profile/${userId}`, data)
  },

  /**
   * Get profile completeness
   */
  getProfileCompleteness: async (userId: string): Promise<ApiResponse<ProfileCompleteness>> => {
    return api.get(`/buyer/profile/${userId}/completeness`)
  },

  /**
   * Get buyer statistics
   */
  getStatistics: async (userId: string): Promise<ApiResponse<BuyerStatistics>> => {
    return api.get(`/buyer/statistics/${userId}`)
  },

  /**
   * Get buyer's RFQs
   */
  getRFQs: async (
    userId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<ApiResponse<{ rfqs: RFQ[]; total: number }>> => {
    return api.get(`/buyer/rfq`, { params: { userId, ...params } })
  },

  /**
   * Get single RFQ
   */
  getRFQ: async (rfqId: string): Promise<ApiResponse<RFQ>> => {
    return api.get(`/buyer/rfq/${rfqId}`)
  },

  /**
   * Create new RFQ
   */
  createRFQ: async (data: CreateRFQFormData & { buyerId: string }): Promise<ApiResponse<RFQ>> => {
    return api.post('/buyer/rfq', data)
  },

  /**
   * Update RFQ
   */
  updateRFQ: async (rfqId: string, data: Partial<RFQ>): Promise<ApiResponse<RFQ>> => {
    return api.put(`/buyer/rfq/${rfqId}`, data)
  },

  /**
   * Submit RFQ for review
   */
  submitRFQ: async (rfqId: string): Promise<ApiResponse<RFQ>> => {
    return api.post(`/buyer/rfq/${rfqId}/submit`)
  },

  /**
   * Save AI answer for RFQ
   */
  saveAIAnswer: async (
    rfqId: string,
    data: { questionNo: number; answer: string }
  ): Promise<ApiResponse<null>> => {
    return api.post(`/buyer/rfq/${rfqId}/answer`, data)
  },

  /**
   * Upload RFQ image
   */
  uploadRFQImage: async (rfqId: string, file: File): Promise<ApiResponse<{ imageUrl: string }>> => {
    const formData = new FormData()
    formData.append('image', file)
    return api.post(`/buyer/rfq/${rfqId}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  /**
   * Select a quote
   */
  selectQuote: async (rfqId: string, quoteId: string): Promise<ApiResponse<null>> => {
    return api.post(`/buyer/rfq/${rfqId}/select-quote`, { quoteId })
  },

  /**
   * Get buyer orders
   */
  getOrders: async (
    userId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PaginatedResponse<Order>> => {
    return api.get(`/buyer/orders`, { params: { userId, ...params } })
  },

  /**
   * Get single order
   */
  getOrder: async (orderId: string): Promise<ApiResponse<Order>> => {
    return api.get(`/buyer/orders/${orderId}`)
  },
}

export default buyerApi
