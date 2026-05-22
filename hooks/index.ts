// Hooks - Central export

// Auth hooks
export {
  authKeys,
  useLogin,
  useRegister,
  useForgotPassword,
  useResetPassword,
  useVerifyEmail,
  useLogout,
  useRequireAuth,
} from './use-auth'

// Buyer hooks
export {
  buyerKeys,
  useBuyerProfile,
  useProfileCompleteness,
  useBuyerStatistics,
  useBuyerRFQs,
  useRFQ,
  useCreateBuyerProfile,
  useUpdateBuyerProfile,
  useCreateRFQ,
  useUpdateRFQ,
  useSubmitRFQ,
  useSaveAIAnswer,
  useSelectQuote,
  useBuyerOrders,
  useOrder,
} from './use-buyer'

// Supplier hooks
export {
  supplierKeys,
  useSupplierProfile,
  useSupplierStatistics,
  useAvailableRFQs,
  useSupplierRFQDetails,
  useSupplierQuotes,
  useQuoteDetails,
  useUpdateSupplierProfile,
  useSubmitQuote,
  useUpdateQuote,
  useAddCertification,
  useRemoveCertification,
} from './use-supplier'

// Admin hooks
export {
  adminKeys,
  useAdminDashboard,
  useRFQQueue,
  useAdminRFQDetails,
  useAvailableSuppliersForRFQ,
  useSupplierList,
  useAdminSupplierDetails,
  useAdminAnalytics,
  useCategories,
  useAssignSuppliers,
  useUpdateRFQStatus,
  useApproveSupplier,
  useRejectSupplier,
  useSuspendSupplier,
} from './use-admin'
