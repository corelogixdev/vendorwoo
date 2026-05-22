import { PrismaClient } from '@prisma/client'
import { logger } from '../utils/logger'

const prisma = new PrismaClient()

interface CreateBuyerProfileInput {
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
}

interface UpdateBuyerProfileInput {
  companyName?: string
  industry?: string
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
}

export class BuyerService {
  /**
   * Create buyer profile
   */
  async createBuyerProfile(input: CreateBuyerProfileInput) {
    try {
      const profile = await prisma.buyerProfile.create({
        data: {
          userId: input.userId,
          companyName: input.companyName,
          industry: input.industry,
          companySize: input.companySize,
          sourcing_frequency: input.sourcing_frequency,
          budgetRange: input.budgetRange,
          contactPerson: input.contactPerson,
          phone: input.phone,
          country: input.country,
          city: input.city,
          address: input.address,
          zipCode: input.zipCode,
          companyWebsite: input.companyWebsite,
          profileComplete: this.isProfileComplete(input),
        },
      })

      logger.info(`Buyer profile created for user ${input.userId}`)
      return profile
    } catch (error) {
      logger.error('Error creating buyer profile', { userId: input.userId, error })
      throw new Error('Failed to create buyer profile')
    }
  }

  /**
   * Get buyer profile by user ID
   */
  async getBuyerProfile(userId: string) {
    try {
      const profile = await prisma.buyerProfile.findUnique({
        where: { userId },
        include: {
          rfqs: {
            select: {
              id: true,
              referenceNo: true,
              status: true,
              createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
      })

      if (!profile) {
        throw new Error('Buyer profile not found')
      }

      return profile
    } catch (error) {
      logger.error('Error fetching buyer profile', { userId, error })
      throw error
    }
  }

  /**
   * Update buyer profile
   */
  async updateBuyerProfile(userId: string, input: UpdateBuyerProfileInput) {
    try {
      const currentProfile = await prisma.buyerProfile.findUnique({
        where: { userId },
      })

      if (!currentProfile) {
        throw new Error('Buyer profile not found')
      }

      const updatedData = {
        ...input,
        profileComplete: this.isProfileComplete({
          ...currentProfile,
          ...input,
        }),
      }

      const profile = await prisma.buyerProfile.update({
        where: { userId },
        data: updatedData,
      })

      logger.info(`Buyer profile updated for user ${userId}`)
      return profile
    } catch (error) {
      logger.error('Error updating buyer profile', { userId, error })
      throw error
    }
  }

  /**
   * Get buyer profile completeness
   */
  async getProfileCompleteness(userId: string) {
    try {
      const profile = await prisma.buyerProfile.findUnique({
        where: { userId },
      })

      if (!profile) {
        throw new Error('Buyer profile not found')
      }

      const fields = {
        companyName: !!profile.companyName,
        industry: !!profile.industry,
        companySize: !!profile.companySize,
        sourcing_frequency: !!profile.sourcing_frequency,
        budgetRange: !!profile.budgetRange,
        contactPerson: !!profile.contactPerson,
        phone: !!profile.phone,
        country: !!profile.country,
        city: !!profile.city,
        address: !!profile.address,
        zipCode: !!profile.zipCode,
        companyWebsite: !!profile.companyWebsite,
      }

      const completedFields = Object.values(fields).filter((v) => v).length
      const totalFields = Object.keys(fields).length
      const completionPercentage = Math.round((completedFields / totalFields) * 100)

      return {
        completionPercentage,
        fields,
        completedFields,
        totalFields,
      }
    } catch (error) {
      logger.error('Error fetching profile completeness', { userId, error })
      throw error
    }
  }

  /**
   * Get buyer statistics
   */
  async getBuyerStatistics(userId: string) {
    try {
      const [totalRFQs, activeRFQs, completedRFQs, quotesReceived] =
        await Promise.all([
          prisma.rFQ.count({ where: { buyerId: userId } }),
          prisma.rFQ.count({
            where: {
              buyerId: userId,
              status: {
                in: ['DRAFT', 'ADMIN_REVIEW', 'SUPPLIERS_ASSIGNED', 'AWAITING_QUOTES'],
              },
            },
          }),
          prisma.rFQ.count({
            where: {
              buyerId: userId,
              status: 'COMPLETED',
            },
          }),
          prisma.rFQ.count({
            where: {
              buyerId: userId,
              status: 'QUOTES_RECEIVED',
            },
          }),
        ])

      return {
        totalRFQs,
        activeRFQs,
        completedRFQs,
        quotesReceived,
      }
    } catch (error) {
      logger.error('Error fetching buyer statistics', { userId, error })
      throw error
    }
  }

  /**
   * Check if profile is complete
   */
  private isProfileComplete(profile: any): boolean {
    const requiredFields = ['companyName', 'industry']
    const optionalFields = [
      'companySize',
      'sourcing_frequency',
      'budgetRange',
      'contactPerson',
      'phone',
      'country',
      'city',
      'address',
      'zipCode',
      'companyWebsite',
    ]

    const allRequired = requiredFields.every((field) => !!profile[field])
    const atleastHalfOptional =
      optionalFields.filter((field) => !!profile[field]).length >=
      optionalFields.length / 2

    return allRequired && atleastHalfOptional
  }
}

export default new BuyerService()
