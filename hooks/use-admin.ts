import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminApi } from '@/lib/api/admin'

// Query keys
export const adminKeys = {
  all: ['admin'] as const,
  dashboard: () => [...adminKeys.all, 'dashboard'] as const,
  rfqQueue: (filters?: object) => [...adminKeys.all, 'rfq-queue', filters] as const,
  rfqDetails: (rfqId: string) => [...adminKeys.all, 'rfq', rfqId] as const,
  availableSuppliers: (rfqId: string) => [...adminKeys.all, 'available-suppliers', rfqId] as const,
  supplierList: (filters?: object) => [...adminKeys.all, 'suppliers', filters] as const,
  supplierDetails: (supplierId: string) => [...adminKeys.all, 'supplier', supplierId] as const,
  analytics: (period?: string) => [...adminKeys.all, 'analytics', period] as const,
  categories: () => [...adminKeys.all, 'categories'] as const,
}

// Get dashboard overview
export function useAdminDashboard() {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: () => adminApi.getDashboardOverview(),
    select: (data) => data.data,
    refetchInterval: 60000, // Refetch every minute
  })
}

// Get RFQ queue
export function useRFQQueue(filters?: {
  status?: string
  category?: string
  sortBy?: string
  page?: number
  limit?: number
}) {
  return useQuery({
    queryKey: adminKeys.rfqQueue(filters),
    queryFn: () => adminApi.getRFQQueue(filters),
  })
}

// Get RFQ details
export function useAdminRFQDetails(rfqId: string | undefined) {
  return useQuery({
    queryKey: adminKeys.rfqDetails(rfqId || ''),
    queryFn: () => adminApi.getRFQDetails(rfqId!),
    enabled: !!rfqId,
    select: (data) => data.data,
  })
}

// Get available suppliers for RFQ
export function useAvailableSuppliersForRFQ(rfqId: string | undefined) {
  return useQuery({
    queryKey: adminKeys.availableSuppliers(rfqId || ''),
    queryFn: () => adminApi.getAvailableSuppliersForRFQ(rfqId!),
    enabled: !!rfqId,
    select: (data) => data.data,
  })
}

// Get supplier list
export function useSupplierList(filters?: { status?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: adminKeys.supplierList(filters),
    queryFn: () => adminApi.getSupplierList(filters),
  })
}

// Get supplier details
export function useAdminSupplierDetails(supplierId: string | undefined) {
  return useQuery({
    queryKey: adminKeys.supplierDetails(supplierId || ''),
    queryFn: () => adminApi.getSupplierDetails(supplierId!),
    enabled: !!supplierId,
    select: (data) => data.data,
  })
}

// Get analytics
export function useAdminAnalytics(period?: 'daily' | 'weekly' | 'monthly') {
  return useQuery({
    queryKey: adminKeys.analytics(period),
    queryFn: () => adminApi.getAnalytics(period),
    select: (data) => data.data,
  })
}

// Get categories
export function useCategories() {
  return useQuery({
    queryKey: adminKeys.categories(),
    queryFn: () => adminApi.getCategories(),
    select: (data) => data.data,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Assign suppliers to RFQ
export function useAssignSuppliers() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rfqId, supplierIds }: { rfqId: string; supplierIds: string[] }) =>
      adminApi.assignSuppliersToRFQ(rfqId, supplierIds),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.rfqDetails(variables.rfqId) })
      queryClient.invalidateQueries({ queryKey: adminKeys.rfqQueue() })
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() })
      toast.success('Suppliers assigned', {
        description: `${variables.supplierIds.length} supplier(s) have been assigned to this RFQ.`,
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to assign suppliers.'
      toast.error('Error', { description: message })
    },
  })
}

// Update RFQ status
export function useUpdateRFQStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rfqId, status }: { rfqId: string; status: string }) =>
      adminApi.updateRFQStatus(rfqId, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.rfqDetails(variables.rfqId) })
      queryClient.invalidateQueries({ queryKey: adminKeys.rfqQueue() })
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() })
      toast.success('Status updated')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update status.'
      toast.error('Error', { description: message })
    },
  })
}

// Approve supplier
export function useApproveSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (supplierId: string) => adminApi.approveSupplier(supplierId),
    onSuccess: (_, supplierId) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.supplierDetails(supplierId) })
      queryClient.invalidateQueries({ queryKey: adminKeys.supplierList() })
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() })
      toast.success('Supplier approved', { description: 'The supplier can now submit quotes.' })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to approve supplier.'
      toast.error('Error', { description: message })
    },
  })
}

// Reject supplier
export function useRejectSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ supplierId, reason }: { supplierId: string; reason?: string }) =>
      adminApi.rejectSupplier(supplierId, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.supplierDetails(variables.supplierId) })
      queryClient.invalidateQueries({ queryKey: adminKeys.supplierList() })
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() })
      toast.success('Supplier rejected')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to reject supplier.'
      toast.error('Error', { description: message })
    },
  })
}

// Suspend supplier
export function useSuspendSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ supplierId, reason }: { supplierId: string; reason?: string }) =>
      adminApi.suspendSupplier(supplierId, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.supplierDetails(variables.supplierId) })
      queryClient.invalidateQueries({ queryKey: adminKeys.supplierList() })
      queryClient.invalidateQueries({ queryKey: adminKeys.dashboard() })
      toast.success('Supplier suspended')
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to suspend supplier.'
      toast.error('Error', { description: message })
    },
  })
}
