import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supplierApi } from '@/lib/api/supplier'
import type { SupplierProfile, SubmitQuoteFormData } from '@/types'

// Query keys
export const supplierKeys = {
  all: ['supplier'] as const,
  profile: (userId: string) => [...supplierKeys.all, 'profile', userId] as const,
  statistics: (userId: string) => [...supplierKeys.all, 'statistics', userId] as const,
  availableRFQs: (supplierId: string) => [...supplierKeys.all, 'available-rfqs', supplierId] as const,
  rfqDetails: (rfqId: string) => [...supplierKeys.all, 'rfq', rfqId] as const,
  quotes: (supplierId: string) => [...supplierKeys.all, 'quotes', supplierId] as const,
  quoteDetails: (quoteId: string) => [...supplierKeys.all, 'quote', quoteId] as const,
}

// Get supplier profile
export function useSupplierProfile(userId: string | undefined) {
  return useQuery({
    queryKey: supplierKeys.profile(userId || ''),
    queryFn: () => supplierApi.getProfile(userId!),
    enabled: !!userId,
    select: (data) => data.data,
  })
}

// Get supplier statistics
export function useSupplierStatistics(userId: string | undefined) {
  return useQuery({
    queryKey: supplierKeys.statistics(userId || ''),
    queryFn: () => supplierApi.getStatistics(userId!),
    enabled: !!userId,
    select: (data) => data.data,
  })
}

// Get available RFQs for supplier
export function useAvailableRFQs(
  supplierId: string | undefined,
  filters?: { category?: string; minQty?: number; maxQty?: number }
) {
  return useQuery({
    queryKey: [...supplierKeys.availableRFQs(supplierId || ''), filters],
    queryFn: () => supplierApi.getAvailableRFQs(supplierId!, filters),
    enabled: !!supplierId,
    select: (data) => data.data,
  })
}

// Get RFQ details for supplier
export function useSupplierRFQDetails(rfqId: string | undefined, supplierId: string | undefined) {
  return useQuery({
    queryKey: supplierKeys.rfqDetails(rfqId || ''),
    queryFn: () => supplierApi.getRFQDetails(rfqId!, supplierId!),
    enabled: !!rfqId && !!supplierId,
    select: (data) => data.data,
  })
}

// Get supplier quotes
export function useSupplierQuotes(supplierId: string | undefined) {
  return useQuery({
    queryKey: supplierKeys.quotes(supplierId || ''),
    queryFn: () => supplierApi.getQuotes(supplierId!),
    enabled: !!supplierId,
    select: (data) => data.data,
  })
}

// Get quote details
export function useQuoteDetails(quoteId: string | undefined, supplierId: string | undefined) {
  return useQuery({
    queryKey: supplierKeys.quoteDetails(quoteId || ''),
    queryFn: () => supplierApi.getQuoteDetails(quoteId!, supplierId!),
    enabled: !!quoteId && !!supplierId,
    select: (data) => data.data,
  })
}

// Create or update supplier profile
export function useUpdateSupplierProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: Partial<SupplierProfile> }) =>
      supplierApi.createOrUpdateProfile(userId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.profile(variables.userId) })
      toast.success('Profile updated', { description: 'Your supplier profile has been saved.' })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update profile.'
      toast.error('Error', { description: message })
    },
  })
}

// Submit quote
export function useSubmitQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      supplierId,
      rfqId,
      data,
    }: {
      supplierId: string
      rfqId: string
      data: SubmitQuoteFormData
    }) => supplierApi.submitQuote(supplierId, rfqId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.quotes(variables.supplierId) })
      queryClient.invalidateQueries({ queryKey: supplierKeys.availableRFQs(variables.supplierId) })
      queryClient.invalidateQueries({ queryKey: supplierKeys.statistics(variables.supplierId) })
      toast.success('Quote submitted', { description: 'Your quote has been submitted successfully.' })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to submit quote.'
      toast.error('Error', { description: message })
    },
  })
}

// Update quote
export function useUpdateQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ quoteId, data }: { quoteId: string; data: Partial<SubmitQuoteFormData> }) =>
      supplierApi.updateQuote(quoteId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.quoteDetails(variables.quoteId) })
      queryClient.invalidateQueries({ queryKey: supplierKeys.all })
      toast.success('Quote updated')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update quote.'
      toast.error('Error', { description: message })
    },
  })
}

// Add certification
export function useAddCertification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      supplierId,
      data,
    }: {
      supplierId: string
      data: {
        certificationName: string
        certificationNo?: string
        issuedDate?: string
        expiryDate?: string
        documentUrl?: string
      }
    }) => supplierApi.addCertification(supplierId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.profile(variables.supplierId) })
      toast.success('Certification added')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to add certification.'
      toast.error('Error', { description: message })
    },
  })
}

// Remove certification
export function useRemoveCertification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ supplierId, certificationId }: { supplierId: string; certificationId: string }) =>
      supplierApi.removeCertification(supplierId, certificationId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.profile(variables.supplierId) })
      toast.success('Certification removed')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to remove certification.'
      toast.error('Error', { description: message })
    },
  })
}
