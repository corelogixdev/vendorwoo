import { prisma } from '@/lib/prisma'
import { logger } from '@/server/utils/logger'
import { AppError } from '@/server/middleware/errorHandler'
import { Prisma } from '@prisma/client'

export class AdminService {
  /**
   * Get admin dashboard overview
   */
  static async getDashboardOverview() {
    try {
      const [
        totalBuyers,
        totalSuppliers,
        activeRFQs,
        pendingRFQs,
        completedRFQs,
        totalQuotes
      ] = await Promise.all([
        prisma.buyerProfile.count(),
        prisma.supplierProfile.count({ where: { status: 'APPROVED' } }),
        prisma.rFQ.count({ where: { status: { in: ['SUPPLIERS_ASSIGNED', 'QUOTES_RECEIVED'] } } }),
        prisma.rFQ.count({ where: { status: 'ADMIN_REVIEW' } }),
        prisma.rFQ.count({ where: { status: 'COMPLETED' } }),
        prisma.quote.count()
      ])

      return {
        totalBuyers,
        totalSuppliers,
        activeRFQs,
        pendingRFQs,
        completedRFQs,
        totalQuotes,
        timestamp: new Date()
      }
    } catch (error) {
      logger.error(`Error fetching dashboard overview: ${error}`)
      throw new AppError('Failed to fetch overview', 500)
    }
  }

  /**
   * Get RFQ management queue with filtering and pagination
   */
  static async getRFQQueue(
    filters?: {
      status?: string
      category?: string
      sortBy?: string
      page?: number
      limit?: number
    }
  ) {
    try {
      const page = filters?.page || 1
      const limit = filters?.limit || 20
      const skip = (page - 1) * limit

      const where: Prisma.RFQWhereInput = {
        status: filters?.status ? filters.status as any : undefined,
        productCategory: filters?.category ? filters.category : undefined
      }

      const [rfqs, total] = await Promise.all([
        prisma.rFQ.findMany({
          where,
          include: {
            buyer: { select: { companyName: true, country: true } },
            priceEstimate: true,
            supplierAssignments: true,
            quotes: true
          },
          orderBy: this.getOrderBy(filters?.sortBy),
          skip,
          take: limit
        }),
        prisma.rFQ.count({ where })
      ])

      return {
        rfqs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    } catch (error) {
      logger.error(`Error fetching RFQ queue: ${error}`)
      throw new AppError('Failed to fetch RFQ queue', 500)
    }
  }

  /**
   * Get available suppliers for RFQ assignment
   */
  static async getAvailableSuppliersForRFQ(rfqId: string) {
    try {
      const rfq = await prisma.rFQ.findUnique({
        where: { id: rfqId },
        select: {
          productCategory: true,
          quantityNeeded: true,
          specialRequirements: true,
          supplierAssignments: { select: { supplierId: true } }
        }
      })

      if (!rfq) {
        throw new AppError('RFQ not found', 404)
      }

      const assignedSupplierIds = rfq.supplierAssignments.map(a => a.supplierId)

      const suppliers = await prisma.supplierProfile.findMany({
        where: {
          status: 'APPROVED',
          industry: {
            contains: rfq.productCategory,
            mode: 'insensitive'
          },
          id: { notIn: assignedSupplierIds }
        },
        select: {
          id: true,
          companyName: true,
          country: true,
          industry: true,
          certifications: true,
          moqDetails: true,
          leadTimeCapabilities: true,
          quotes: { select: { id: true } }
        },
        take: 50
      })

      return suppliers.map(supplier => ({
        ...supplier,
        successfulQuotes: supplier.quotes.length
      }))
    } catch (error) {
      if (error instanceof AppError) throw error
      logger.error(`Error fetching available suppliers: ${error}`)
      throw new AppError('Failed to fetch suppliers', 500)
    }
  }

  /**
   * Assign suppliers to RFQ
   */
  static async assignSuppliersToRFQ(rfqId: string, supplierIds: string[]) {
    try {
      const rfq = await prisma.rFQ.findUnique({
        where: { id: rfqId }
      })

      if (!rfq) {
        throw new AppError('RFQ not found', 404)
      }

      if (supplierIds.length === 0) {
        throw new AppError('At least one supplier must be selected', 400)
      }

      // Create assignments
      const assignments = await Promise.all(
        supplierIds.map(supplierId =>
          prisma.supplierRFQAssignment.create({
            data: {
              rfqId,
              supplierId
            },
            include: {
              supplier: { select: { companyName: true, user: { select: { email: true } } } }
            }
          })
        )
      )

      // Update RFQ status
      await prisma.rFQ.update({
        where: { id: rfqId },
        data: { status: 'SUPPLIERS_ASSIGNED' }
      })

      logger.info(`Assigned ${supplierIds.length} suppliers to RFQ ${rfqId}`)
      return assignments
    } catch (error) {
      if (error instanceof AppError) throw error
      logger.error(`Error assigning suppliers: ${error}`)
      throw new AppError('Failed to assign suppliers', 500)
    }
  }

  /**
   * Get analytics data
   */
  static async getAnalytics(period?: 'daily' | 'weekly' | 'monthly') {
    try {
      const now = new Date()
      const startDate = this.getStartDate(period || 'monthly')

      const [rfqVolume, quoteVolume, completionStats] = await Promise.all([
        prisma.rFQ.findMany({
          where: {
            createdAt: { gte: startDate }
          },
          select: { createdAt: true, productCategory: true }
        }),
        prisma.quote.findMany({
          where: {
            createdAt: { gte: startDate }
          },
          select: { createdAt: true, status: true }
        }),
        prisma.rFQ.findMany({
          where: {
            status: 'COMPLETED',
            updatedAt: { gte: startDate }
          },
          select: { id: true }
        })
      ])

      const categoryStats = this.groupByCategory(rfqVolume)

      return {
        rfqVolume: rfqVolume.length,
        quoteVolume: quoteVolume.length,
        averageQuoteTimeHours: 24, // Placeholder
        supplierResponseRate: ((quoteVolume.length / Math.max(rfqVolume.length, 1)) * 100).toFixed(2),
        quoteSelectionRate: ((completionStats.length / Math.max(rfqVolume.length, 1)) * 100).toFixed(2),
        completionRate: ((completionStats.length / Math.max(rfqVolume.length, 1)) * 100).toFixed(2),
        categoryDistribution: categoryStats,
        period: period || 'monthly'
      }
    } catch (error) {
      logger.error(`Error fetching analytics: ${error}`)
      throw new AppError('Failed to fetch analytics', 500)
    }
  }

  /**
   * Get supplier management list
   */
  static async getSupplierList(filters?: { status?: string; page?: number; limit?: number }) {
    try {
      const page = filters?.page || 1
      const limit = filters?.limit || 20
      const skip = (page - 1) * limit

      const where: Prisma.SupplierProfileWhereInput = filters?.status
        ? { status: filters.status as any }
        : {}

      const [suppliers, total] = await Promise.all([
        prisma.supplierProfile.findMany({
          where,
          include: {
            user: { select: { email: true } },
            quotes: { select: { id: true, status: true } }
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit
        }),
        prisma.supplierProfile.count({ where })
      ])

      return {
        suppliers: suppliers.map(s => ({
          ...s,
          totalQuotes: s.quotes.length,
          selectedQuotes: s.quotes.filter(q => q.status === 'SELECTED').length
        })),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    } catch (error) {
      logger.error(`Error fetching supplier list: ${error}`)
      throw new AppError('Failed to fetch suppliers', 500)
    }
  }

  /**
   * Approve supplier
   */
  static async approveSupplier(supplierId: string) {
    try {
      const supplier = await prisma.supplierProfile.update({
        where: { id: supplierId },
        data: { status: 'APPROVED' }
      })
      logger.info(`Supplier approved: ${supplierId}`)
      return supplier
    } catch (error) {
      logger.error(`Error approving supplier: ${error}`)
      throw new AppError('Failed to approve supplier', 500)
    }
  }

  /**
   * Reject supplier
   */
  static async rejectSupplier(supplierId: string, reason?: string) {
    try {
      const supplier = await prisma.supplierProfile.update({
        where: { id: supplierId },
        data: {
          status: 'REJECTED'
        }
      })
      logger.info(`Supplier rejected: ${supplierId} - ${reason || 'No reason provided'}`)
      return supplier
    } catch (error) {
      logger.error(`Error rejecting supplier: ${error}`)
      throw new AppError('Failed to reject supplier', 500)
    }
  }

  /**
   * Helper: Get order by clause
   */
  private static getOrderBy(sortBy?: string) {
    const sortMap: Record<string, any> = {
      newest: { createdAt: 'desc' },
      oldest: { createdAt: 'asc' },
      category: { productCategory: 'asc' },
      budget: { budgetRange: 'desc' }
    }
    return sortMap[sortBy || 'newest']
  }

  /**
   * Helper: Get start date based on period
   */
  private static getStartDate(period: 'daily' | 'weekly' | 'monthly'): Date {
    const now = new Date()
    switch (period) {
      case 'daily':
        return new Date(now.setDate(now.getDate() - 1))
      case 'weekly':
        return new Date(now.setDate(now.getDate() - 7))
      case 'monthly':
        return new Date(now.setMonth(now.getMonth() - 1))
      default:
        return new Date(now.setMonth(now.getMonth() - 1))
    }
  }

  /**
   * Helper: Group RFQs by category
   */
  private static groupByCategory(rfqs: any[]) {
    const categories: Record<string, number> = {}
    rfqs.forEach(rfq => {
      categories[rfq.productCategory] = (categories[rfq.productCategory] || 0) + 1
    })
    return categories
  }
}
