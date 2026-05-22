import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { buyerApi } from '@/lib/api/buyer'
import type { BuyerProfile, RFQ, CreateRFQFormData, Order } from '@/types'

// Query keys
export const buyerKeys = {
  all: ['buyer'] as const,
  profile: (userId: string) => [...buyerKeys.all, 'profile', userId] as const,
  profileCompleteness: (userId: string) => [...buyerKeys.all, 'completeness', userId] as const,
  statistics: (userId: string) => [...buyerKeys.all, 'statistics', userId] as const,
  rfqs: (userId: string) => [...buyerKeys.all, 'rfqs', userId] as const,
  rfq: (rfqId: string) => [...buyerKeys.all, 'rfq', rfqId] as const,
  orders: (userId: string) => [...buyerKeys.all, 'orders', userId] as const,
  order: (orderId: string) => [...buyerKeys.all, 'order', orderId] as const,
}

// Get buyer profile
export function useBuyerProfile(userId: string | undefined) {
  return useQuery({
    queryKey: buyerKeys.profile(userId || ''),
    queryFn: () => buyerApi.getProfile(userId!),
    enabled: !!userId,
    select: (data) => data.data,
  })
}

// Get profile completeness
export function useProfileCompleteness(userId: string | undefined) {
  return useQuery({
    queryKey: buyerKeys.profileCompleteness(userId || ''),
    queryFn: () => buyerApi.getProfileCompleteness(userId!),
    enabled: !!userId,
    select: (data) => data.data,
  })
}

// Get buyer statistics
export function useBuyerStatistics(userId: string | undefined) {
  return useQuery({
    queryKey: buyerKeys.statistics(userId || ''),
    queryFn: () => buyerApi.getStatistics(userId!),
    enabled: !!userId,
    select: (data) => data.data,
  })
}

// Get buyer RFQs
export function useBuyerRFQs(userId: string | undefined, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: [...buyerKeys.rfqs(userId || ''), params],
    queryFn: () => buyerApi.getRFQs(userId!, params),
    enabled: !!userId,
    select: (data) => data.data,
  })
}

// Get single RFQ
export function useRFQ(rfqId: string | undefined) {
  return useQuery({
    queryKey: buyerKeys.rfq(rfqId || ''),
    queryFn: () => buyerApi.getRFQ(rfqId!),
    enabled: !!rfqId,
    select: (data) => data.data,
  })
}

// Create buyer profile
export function useCreateBuyerProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: Partial<BuyerProfile>) => buyerApi.createProfile(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: buyerKeys.profile(variables.userId || '') })
      toast.success('Profile created', { description: 'Your buyer profile has been created.' })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create profile.'
      toast.error('Error', { description: message })
    },
  })
}

// Update buyer profile
export function useUpdateBuyerProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: Partial<BuyerProfile> }) =>
      buyerApi.updateProfile(userId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: buyerKeys.profile(variables.userId) })
      queryClient.invalidateQueries({ queryKey: buyerKeys.profileCompleteness(variables.userId) })
      toast.success('Profile updated', { description: 'Your profile has been updated successfully.' })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update profile.'
      toast.error('Error', { description: message })
    },
  })
}

// Create RFQ
export function useCreateRFQ() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateRFQFormData & { buyerId: string }) => buyerApi.createRFQ(data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: buyerKeys.rfqs(variables.buyerId) })
      queryClient.invalidateQueries({ queryKey: buyerKeys.statistics(variables.buyerId) })
      toast.success('RFQ created', { description: `Reference: ${response.data?.referenceNo}` })
      return response.data
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create RFQ.'
      toast.error('Error', { description: message })
    },
  })
}

// Update RFQ
export function useUpdateRFQ() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rfqId, data }: { rfqId: string; data: Partial<RFQ> }) =>
      buyerApi.updateRFQ(rfqId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: buyerKeys.rfq(variables.rfqId) })
      toast.success('RFQ updated')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update RFQ.'
      toast.error('Error', { description: message })
    },
  })
}

// Submit RFQ
export function useSubmitRFQ() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (rfqId: string) => buyerApi.submitRFQ(rfqId),
    onSuccess: (_, rfqId) => {
      queryClient.invalidateQueries({ queryKey: buyerKeys.rfq(rfqId) })
      queryClient.invalidateQueries({ queryKey: buyerKeys.all })
      toast.success('RFQ submitted', { description: 'Your RFQ has been submitted for admin review.' })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to submit RFQ.'
      toast.error('Error', { description: message })
    },
  })
}

// Save AI answer
export function useSaveAIAnswer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rfqId, data }: { rfqId: string; data: { questionNo: number; answer: string } }) =>
      buyerApi.saveAIAnswer(rfqId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: buyerKeys.rfq(variables.rfqId) })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to save answer.'
      toast.error('Error', { description: message })
    },
  })
}

// Select quote
export function useSelectQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rfqId, quoteId }: { rfqId: string; quoteId: string }) =>
      buyerApi.selectQuote(rfqId, quoteId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: buyerKeys.rfq(variables.rfqId) })
      queryClient.invalidateQueries({ queryKey: buyerKeys.all })
      toast.success('Quote selected', { description: 'You can now proceed to payment.' })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to select quote.'
      toast.error('Error', { description: message })
    },
  })
}

// Get orders
export function useBuyerOrders(userId: string | undefined, params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: [...buyerKeys.orders(userId || ''), params],
    queryFn: () => buyerApi.getOrders(userId!, params),
    enabled: !!userId,
  })
}

// Get single order
export function useOrder(orderId: string | undefined) {
  return useQuery({
    queryKey: buyerKeys.order(orderId || ''),
    queryFn: () => buyerApi.getOrder(orderId!),
    enabled: !!orderId,
    select: (data) => data.data,
  })
}
