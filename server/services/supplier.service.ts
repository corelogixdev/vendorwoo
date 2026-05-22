import { prisma } from '@/lib/prisma'
import { logger } from '@/server/utils/logger'
import { AppError } from '@/server/middleware/errorHandler'

export class SupplierService {
  /**
   * Create or update supplier profile
   */
  static async createOrUpdateProfile(userId: string, profileData: any) {
    try {
      const existingProfile = await prisma.supplierProfile.findUnique({
        where: { userId }
      })

      if (existingProfile) {
        const updated = await prisma.supplierProfile.update({
          where: { userId },
          data: {
            companyName: profileData.companyName,
            country: profileData.country,
            industry: profileData.industry,
            businessLicenseNumber: profileData.businessLicenseNumber,
            yearsInBusiness: profileData.yearsInBusiness,
            annualTurnover: profileData.annualTurnover,
            certifications: profileData.certifications || [],
            paymentMethods: profileData.paymentMethods || [],
            leadTimeCapabilities: profileData.leadTimeCapabilities || {},
            moqDetails: profileData.moqDetails || {},
            profileCompleteness: this.calculateCompleteness(profileData),
            status: 'PENDING_APPROVAL'
          },
          include: { user: { select: { email: true } } }
        })
        logger.info(`Supplier profile updated: ${userId}`)
        return updated
      }

      const created = await prisma.supplierProfile.create({
        data: {
          userId,
          companyName: profileData.companyName,
          country: profileData.country,
          industry: profileData.industry,
          businessLicenseNumber: profileData.businessLicenseNumber,
          yearsInBusiness: profileData.yearsInBusiness,
          annualTurnover: profileData.annualTurnover,
          certifications: profileData.certifications || [],
          paymentMethods: profileData.paymentMethods || [],
          leadTimeCapabilities: profileData.leadTimeCapabilities || {},
          moqDetails: profileData.moqDetails || {},
          profileCompleteness: this.calculateCompleteness(profileData),
          status: 'PENDING_APPROVAL'
        },
        include: { user: { select: { email: true } } }
      })
      logger.info(`Supplier profile created: ${userId}`)
      return created
    } catch (error) {
      logger.error(`Error creating/updating supplier profile: ${error}`)
      throw new AppError('Failed to create/update supplier profile', 500)
    }
  }

  /**
   * Get supplier profile by userId
   */
  static async getProfileByUserId(userId: string) {
    try {
      const profile = await prisma.supplierProfile.findUnique({
        where: { userId },
        include: {
          user: { select: { email: true, createdAt: true } },
          quotes: { select: { id: true, status: true, createdAt: true } }
        }
      })

      if (!profile) {
        throw new AppError('Supplier profile not found', 404)
      }

      return profile
    } catch (error) {
      if (error instanceof AppError) throw error
      logger.error(`Error fetching supplier profile: ${error}`)
      throw new AppError('Failed to fetch supplier profile', 500)
    }
  }

  /**
   * Get available RFQs for supplier (with filtering)
   */
  static async getAvailableRFQs(
    supplierId: string,
    filters?: {
      category?: string
      minQty?: number
      maxQty?: number
      leadTime?: number
      moq?: number
    }
  ) {
    try {
      const supplier = await prisma.supplierProfile.findUnique({
        where: { userId: supplierId },
        select: { industry: true }
      })

      if (!supplier) {
        throw new AppError('Supplier not found', 404)
      }

      const query: any = {
        status: 'SUPPLIERS_ASSIGNED',
        supplierAssignments: {
          some: {
            supplierId
          }
        }
      }

      if (filters?.category) {
        query.productCategory = filters.category
      }

      const rfqs = await prisma.rFQ.findMany({
        where: query,
        include: {
          buyer: { select: { companyName: true, country: true } },
          priceEstimate: true,
          supplierAssignments: {
            where: { supplierId },
            select: { createdAt: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      })

      return rfqs
    } catch (error) {
      if (error instanceof AppError) throw error
      logger.error(`Error fetching available RFQs: ${error}`)
      throw new AppError('Failed to fetch available RFQs', 500)
    }
  }

  /**
   * Submit a quote for RFQ
   */
  static async submitQuote(supplierId: string, rfqId: string, quoteData: any) {
    try {
      // Check if supplier has already quoted
      const existingQuote = await prisma.quote.findFirst({
        where: {
          rfqId,
          supplierId
        }
      })

      if (existingQuote) {
        throw new AppError('Quote already submitted for this RFQ', 400)
      }

      // Validate quote data
      if (!quoteData.unitPrice || quoteData.unitPrice <= 0) {
        throw new AppError('Unit price must be greater than 0', 400)
      }

      const quote = await prisma.quote.create({
        data: {
          rfqId,
          supplierId,
          unitPrice: quoteData.unitPrice,
          moq: quoteData.moq,
          deliveryTimeDays: quoteData.deliveryTimeDays,
          leadTimeDays: quoteData.leadTimeDays,
          certifications: quoteData.certifications || [],
          paymentTerms: quoteData.paymentTerms,
          warrantyPeriod: quoteData.warrantyPeriod,
          currency: quoteData.currency || 'USD',
          notes: quoteData.notes,
          status: 'SUBMITTED'
        },
        include: {
          supplier: { select: { companyName: true, country: true } },
          rfq: { select: { quantityNeeded: true, referenceNo: true } }
        }
      })

      logger.info(`Quote submitted: ${quote.id} for RFQ ${rfqId}`)
      return quote
    } catch (error) {
      if (error instanceof AppError) throw error
      logger.error(`Error submitting quote: ${error}`)
      throw new AppError('Failed to submit quote', 500)
    }
  }

  /**
   * Get quotes submitted by supplier
   */
  static async getSupplierQuotes(supplierId: string) {
    try {
      const quotes = await prisma.quote.findMany({
        where: { supplierId },
        include: {
          rfq: {
            select: {
              id: true,
              referenceNo: true,
              productDescription: true,
              quantityNeeded: true,
              buyer: { select: { companyName: true, country: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })

      return quotes
    } catch (error) {
      logger.error(`Error fetching supplier quotes: ${error}`)
      throw new AppError('Failed to fetch quotes', 500)
    }
  }

  /**
   * Get quote details
   */
  static async getQuoteDetails(quoteId: string, supplierId: string) {
    try {
      const quote = await prisma.quote.findUnique({
        where: { id: quoteId },
        include: {
          rfq: {
            select: {
              id: true,
              referenceNo: true,
              productCategory: true,
              productDescription: true,
              quantityNeeded: true,
              specialRequirements: true,
              buyer: { select: { companyName: true, country: true } },
              aiAnswers: true,
              priceEstimate: true
            }
          },
          supplier: { select: { companyName: true, country: true } }
        }
      })

      if (!quote) {
        throw new AppError('Quote not found', 404)
      }

      if (quote.supplierId !== supplierId) {
        throw new AppError('Unauthorized access', 403)
      }

      return quote
    } catch (error) {
      if (error instanceof AppError) throw error
      logger.error(`Error fetching quote details: ${error}`)
      throw new AppError('Failed to fetch quote', 500)
    }
  }

  /**
   * Get supplier statistics
   */
  static async getSupplierStatistics(supplierId: string) {
    try {
      const quotes = await prisma.quote.findMany({
        where: { supplierId }
      })

      const totalQuotes = quotes.length
      const selectedQuotes = quotes.filter(q => q.status === 'SELECTED').length
      const responseRate = totalQuotes > 0 ? ((selectedQuotes / totalQuotes) * 100).toFixed(2) : '0.00'

      const avgLeadTime = quotes.length > 0
        ? Math.round(quotes.reduce((sum, q) => sum + (q.leadTimeDays || 0), 0) / quotes.length)
        : 0

      return {
        totalQuotesSubmitted: totalQuotes,
        quotesSelected: selectedQuotes,
        responseRate: parseFloat(responseRate),
        averageLeadTime: avgLeadTime,
        thisMonthQuotes: quotes.filter(q => {
          const date = new Date(q.createdAt)
          const now = new Date()
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        }).length
      }
    } catch (error) {
      logger.error(`Error fetching supplier statistics: ${error}`)
      throw new AppError('Failed to fetch statistics', 500)
    }
  }

  /**
   * Calculate profile completeness percentage
   */
  private static calculateCompleteness(data: any): number {
    const fields = [
      'companyName',
      'country',
      'industry',
      'businessLicenseNumber',
      'yearsInBusiness',
      'annualTurnover',
      'certifications',
      'paymentMethods',
      'leadTimeCapabilities',
      'moqDetails'
    ]

    const completedFields = fields.filter(field => data[field]).length
    return Math.round((completedFields / fields.length) * 100)
  }

  /**
   * Get supplier profile for public view
   */
  static async getPublicProfile(supplierId: string) {
    try {
      const profile = await prisma.supplierProfile.findUnique({
        where: { id: supplierId },
        select: {
          id: true,
          companyName: true,
          country: true,
          industry: true,
          yearsInBusiness: true,
          certifications: true,
          paymentMethods: true,
          createdAt: true,
          status: true,
          quotes: {
            where: { status: 'SELECTED' },
            select: { id: true }
          }
        }
      })

      if (!profile) {
        throw new AppError('Supplier not found', 404)
      }

      return {
        ...profile,
        successfulQuotes: profile.quotes.length
      }
    } catch (error) {
      if (error instanceof AppError) throw error
      logger.error(`Error fetching public profile: ${error}`)
      throw new AppError('Failed to fetch supplier profile', 500)
    }
  }
}
