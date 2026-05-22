import { PrismaClient, RFQStatus, RFQ } from '@prisma/client'
import { logger } from '../utils/logger'

const prisma = new PrismaClient()

interface CreateRFQInput {
  buyerId: string
  productCategory: string
  productDescription: string
  quantityNeeded: number
  budgetRange?: string
  deliveryTimeline: string
  specialRequirements?: string
}

interface UpdateRFQInput {
  status?: RFQStatus
  aiAnswers?: Array<{
    questionNo: number
    question: string
    questionType: string
    answer?: string
    options?: string
    isRequired: boolean
  }>
}

export class RFQService {
  /**
   * Create a new RFQ
   */
  async createRFQ(input: CreateRFQInput): Promise<RFQ> {
    try {
      // Get the next reference number
      const lastRFQ = await prisma.rFQ.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { referenceNo: true },
      })

      let nextNumber = 1
      if (lastRFQ && lastRFQ.referenceNo) {
        const currentNumber = parseInt(lastRFQ.referenceNo.split('-')[1] || '0')
        nextNumber = currentNumber + 1
      }

      const referenceNo = `RFQ-${String(nextNumber).padStart(6, '0')}`

      const rfq = await prisma.rFQ.create({
        data: {
          buyerId: input.buyerId,
          referenceNo,
          productCategory: input.productCategory,
          productDescription: input.productDescription,
          quantityNeeded: input.quantityNeeded,
          budgetRange: input.budgetRange,
          deliveryTimeline: input.deliveryTimeline,
          specialRequirements: input.specialRequirements,
          status: RFQStatus.DRAFT,
        },
        include: {
          aiAnswers: true,
          priceEstimate: true,
          images: true,
        },
      })

      logger.info(`RFQ created: ${rfq.id} with reference ${rfq.referenceNo}`)
      return rfq
    } catch (error) {
      logger.error('Error creating RFQ', { error })
      throw new Error('Failed to create RFQ')
    }
  }

  /**
   * Get RFQ by ID
   */
  async getRFQById(rfqId: string) {
    try {
      const rfq = await prisma.rFQ.findUnique({
        where: { id: rfqId },
        include: {
          buyer: {
            select: { id: true, companyName: true, industry: true },
          },
          aiAnswers: {
            orderBy: { questionNo: 'asc' },
          },
          priceEstimate: true,
          images: true,
          supplierAssignments: {
            include: {
              supplier: {
                select: { id: true, companyName: true, country: true },
              },
            },
          },
          quotes: {
            include: {
              supplier: {
                select: { id: true, companyName: true },
              },
            },
          },
        },
      })

      if (!rfq) {
        throw new Error('RFQ not found')
      }

      return rfq
    } catch (error) {
      logger.error('Error fetching RFQ', { rfqId, error })
      throw error
    }
  }

  /**
   * Get all RFQs for a buyer
   */
  async getBuyerRFQs(buyerId: string, limit = 20, offset = 0) {
    try {
      const [rfqs, total] = await Promise.all([
        prisma.rFQ.findMany({
          where: { buyerId },
          include: {
            aiAnswers: {
              select: { questionNo: true },
            },
            priceEstimate: {
              select: { estimatedUnitPrice: true, confidenceScore: true },
            },
            quotes: {
              select: { id: true, status: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
        }),
        prisma.rFQ.count({ where: { buyerId } }),
      ])

      return {
        rfqs,
        total,
        limit,
        offset,
      }
    } catch (error) {
      logger.error('Error fetching buyer RFQs', { buyerId, error })
      throw error
    }
  }

  /**
   * Update RFQ status
   */
  async updateRFQStatus(rfqId: string, status: RFQStatus) {
    try {
      const rfq = await prisma.rFQ.update({
        where: { id: rfqId },
        data: {
          status,
          submittedAt: status === RFQStatus.ADMIN_REVIEW ? new Date() : undefined,
        },
        include: {
          aiAnswers: true,
          priceEstimate: true,
        },
      })

      logger.info(`RFQ ${rfqId} status updated to ${status}`)
      return rfq
    } catch (error) {
      logger.error('Error updating RFQ status', { rfqId, status, error })
      throw error
    }
  }

  /**
   * Add AI answer to RFQ
   */
  async addAIAnswer(
    rfqId: string,
    questionNo: number,
    question: string,
    questionType: string,
    answer?: string,
    options?: string
  ) {
    try {
      const aiAnswer = await prisma.aIAnswer.upsert({
        where: {
          rfqId_questionNo: {
            rfqId,
            questionNo,
          },
        },
        update: {
          answer,
          question,
          questionType,
          options,
        },
        create: {
          rfqId,
          questionNo,
          question,
          questionType,
          answer,
          options,
          isRequired: true,
        },
      })

      return aiAnswer
    } catch (error) {
      logger.error('Error adding AI answer', { rfqId, questionNo, error })
      throw error
    }
  }

  /**
   * Get all AI answers for RFQ
   */
  async getRFQAnswers(rfqId: string) {
    try {
      const answers = await prisma.aIAnswer.findMany({
        where: { rfqId },
        orderBy: { questionNo: 'asc' },
      })

      return answers
    } catch (error) {
      logger.error('Error fetching RFQ answers', { rfqId, error })
      throw error
    }
  }

  /**
   * Add image to RFQ
   */
  async addRFQImage(rfqId: string, imageUrl: string) {
    try {
      const image = await prisma.rFQImage.create({
        data: {
          rfqId,
          imageUrl,
        },
      })

      return image
    } catch (error) {
      logger.error('Error adding RFQ image', { rfqId, error })
      throw error
    }
  }

  /**
   * Get all images for RFQ
   */
  async getRFQImages(rfqId: string) {
    try {
      const images = await prisma.rFQImage.findMany({
        where: { rfqId },
      })

      return images
    } catch (error) {
      logger.error('Error fetching RFQ images', { rfqId, error })
      throw error
    }
  }

  /**
   * Set price estimate for RFQ
   */
  async setPriceEstimate(
    rfqId: string,
    estimatedUnitPrice: number,
    estimatedTotalPrice: number,
    confidenceScore: number,
    comparableSources: number,
    reasoning?: string
  ) {
    try {
      const estimate = await prisma.priceEstimate.upsert({
        where: { rfqId },
        update: {
          estimatedUnitPrice,
          estimatedTotalPrice,
          confidenceScore,
          comparableSources,
          reasoning,
        },
        create: {
          rfqId,
          estimatedUnitPrice,
          estimatedTotalPrice,
          confidenceScore,
          comparableSources,
          reasoning,
        },
      })

      logger.info(`Price estimate set for RFQ ${rfqId}`)
      return estimate
    } catch (error) {
      logger.error('Error setting price estimate', { rfqId, error })
      throw error
    }
  }

  /**
   * Get price estimate for RFQ
   */
  async getPriceEstimate(rfqId: string) {
    try {
      const estimate = await prisma.priceEstimate.findUnique({
        where: { rfqId },
      })

      return estimate
    } catch (error) {
      logger.error('Error fetching price estimate', { rfqId, error })
      throw error
    }
  }

  /**
   * Submit RFQ for admin review
   */
  async submitRFQ(rfqId: string) {
    try {
      const rfq = await prisma.rFQ.update({
        where: { id: rfqId },
        data: {
          status: RFQStatus.ADMIN_REVIEW,
          submittedAt: new Date(),
        },
        include: {
          aiAnswers: true,
          priceEstimate: true,
        },
      })

      logger.info(`RFQ ${rfqId} submitted for admin review`)
      return rfq
    } catch (error) {
      logger.error('Error submitting RFQ', { rfqId, error })
      throw error
    }
  }
}

export default new RFQService()
