// ============================================
// VendorWoo Frontend Type Definitions
// ============================================

// User & Auth Types
export type UserRole = 'BUYER' | 'SUPPLIER' | 'ADMIN'

export interface User {
  id: string
  email: string
  role: UserRole
  createdAt: string
  updatedAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface LoginResponse {
  success: boolean
  message: string
  data: {
    user: User
    accessToken: string
    refreshToken: string
  }
}

export interface RegisterResponse {
  success: boolean
  message: string
  data: {
    id: string
    email: string
    role: UserRole
  }
}

// Buyer Types
export interface BuyerProfile {
  id: string
  userId: string
  companyName: string
  industry: string
  companySize?: string
  sourcing_frequency?: string
  budgetRange?: string
  contactPerson?: string
  phone?: string
  country?: string
  city?: string
  address?: string
  zipCode?: string
  companyWebsite?: string
  emailVerified: boolean
  profileComplete: boolean
  createdAt: string
  updatedAt: string
  rfqs?: RFQSummary[]
}

export interface BuyerStatistics {
  totalRFQs: number
  activeRFQs: number
  completedRFQs: number
  quotesReceived: number
}

export interface ProfileCompleteness {
  completionPercentage: number
  completedFields: number
  totalFields: number
  fields: Record<string, boolean>
}

// Supplier Types
export type SupplierApprovalStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED' | 'REJECTED'

export interface SupplierProfile {
  id: string
  userId: string
  companyName: string
  country: string
  industry: string
  yearsInBusiness: number
  annualTurnover?: string
  businessLicenseNo?: string
  phone?: string
  contactPerson?: string
  companyWebsite?: string
  emailVerified: boolean
  profileComplete: boolean
  approvalStatus: SupplierApprovalStatus
  approvedAt?: string
  leadTimeCapabilities?: string
  moqDetails?: string
  paymentMethods?: string
  certifications?: Certification[]
  createdAt: string
  updatedAt: string
  quotes?: Quote[]
}

export interface Certification {
  id: string
  supplierId: string
  certificationName: string
  certificationNo?: string
  issuedDate?: string
  expiryDate?: string
  documentUrl?: string
}

export interface SupplierStatistics {
  totalQuotesSubmitted: number
  quotesSelected: number
  responseRate: number
  averageLeadTime: number
  thisMonthQuotes: number
}

// RFQ Types
export type RFQStatus =
  | 'DRAFT'
  | 'ADMIN_REVIEW'
  | 'SUPPLIERS_ASSIGNED'
  | 'AWAITING_QUOTES'
  | 'QUOTES_RECEIVED'
  | 'QUOTE_SELECTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export interface RFQSummary {
  id: string
  referenceNo: string
  status: RFQStatus
  createdAt: string
}

export interface RFQ {
  id: string
  buyerId: string
  referenceNo: string
  productCategory: string
  productDescription: string
  quantityNeeded: number
  budgetRange?: string
  deliveryTimeline: string
  specialRequirements?: string
  status: RFQStatus
  createdAt: string
  updatedAt: string
  submittedAt?: string
  buyer?: BuyerProfile
  aiAnswers?: AIAnswer[]
  priceEstimate?: PriceEstimate
  images?: RFQImage[]
  supplierAssignments?: SupplierRFQAssignment[]
  quotes?: Quote[]
}

export interface AIAnswer {
  id: string
  rfqId: string
  questionNo: number
  question: string
  questionType: string
  answer?: string
  options?: string
  isRequired: boolean
  createdAt: string
  updatedAt: string
}

export interface PriceEstimate {
  id: string
  rfqId: string
  estimatedUnitPrice: number
  estimatedTotalPrice: number
  confidenceScore: number
  comparableSources: number
  estimationModel?: string
  reasoning?: string
  createdAt: string
  updatedAt: string
}

export interface RFQImage {
  id: string
  rfqId: string
  imageUrl: string
  uploadedAt: string
}

export interface SupplierRFQAssignment {
  id: string
  rfqId: string
  supplierId: string
  assignedAt: string
  notifiedAt?: string
  status: AssignmentStatus
  supplier?: SupplierProfile
}

export type AssignmentStatus = 'PENDING' | 'NOTIFIED' | 'VIEWED' | 'QUOTED' | 'SKIPPED'

// Quote Types
export type QuoteStatus = 'DRAFT' | 'SUBMITTED' | 'SELECTED' | 'REJECTED' | 'COMPLETED'

export interface Quote {
  id: string
  rfqId: string
  supplierId: string
  unitPrice: number
  moq: number
  deliveryTime: number
  leadTime: number
  certifications?: string
  paymentTerms: string
  warrantyPeriod?: string
  currency: string
  notes?: string
  totalPrice: number
  status: QuoteStatus
  selectedAt?: string
  createdAt: string
  updatedAt: string
  rfq?: RFQ
  supplier?: SupplierProfile
}

// Order Types
export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PAYMENT_FAILED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'COMPLETED'
  | 'REFUNDED'

export interface Order {
  id: string
  buyerId: string
  rfqId: string
  status: OrderStatus
  totalAmount: number
  stripeSessionId?: string
  paidAt?: string
  createdAt: string
  updatedAt: string
  buyer?: BuyerProfile
  rfq?: RFQ
  items?: OrderItem[]
}

export interface OrderItem {
  id: string
  orderId: string
  quoteId: string
  supplierId: string
  quantity: number
  unitPrice: number
  totalPrice: number
  createdAt: string
  updatedAt: string
  quote?: Quote
  supplier?: SupplierProfile
}

// Notification Types
export interface Notification {
  id: string
  userId: string
  type: string
  title: string
  message: string
  isRead: boolean
  dataId?: string
  createdAt: string
  readAt?: string
}

// Admin Types
export interface AdminDashboardOverview {
  totalBuyers: number
  totalSuppliers: number
  activeRFQs: number
  pendingRFQs: number
  completedRFQs: number
  totalQuotes: number
  timestamp: string
}

export interface AdminAnalytics {
  rfqVolume: number
  quoteVolume: number
  averageQuoteTimeHours: number
  supplierResponseRate: string
  quoteSelectionRate: string
  completionRate: string
  categoryDistribution: Record<string, number>
  period: 'daily' | 'weekly' | 'monthly'
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  message?: string
  data?: T
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// Form Types
export interface LoginFormData {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterFormData {
  email: string
  password: string
  confirmPassword: string
  role: UserRole
  companyName: string
  industry: string
  country?: string
  yearsInBusiness?: number
}

export interface CreateRFQFormData {
  productCategory: string
  productDescription: string
  quantityNeeded: number
  budgetRange?: string
  deliveryTimeline: string
  specialRequirements?: string
}

export interface SubmitQuoteFormData {
  unitPrice: number
  moq: number
  deliveryTimeDays: number
  leadTimeDays: number
  certifications?: string[]
  paymentTerms: string
  warrantyPeriod?: string
  currency?: string
  notes?: string
}
