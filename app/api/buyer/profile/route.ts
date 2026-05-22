import { NextRequest, NextResponse } from 'next/server'
import buyerService from '@/server/services/buyer.service'
import { logger } from '@/server/utils/logger'

export async function POST(request: NextRequest) {
  try {
    // Verify auth
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ message: 'User not found' }, { status: 401 })
    }

    const body = await request.json()

    // Validate required fields
    if (!body.companyName || !body.industry) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    const profile = await buyerService.createBuyerProfile({
      userId,
      companyName: body.companyName,
      industry: body.industry,
      companySize: body.companySize,
      sourcing_frequency: body.sourcing_frequency,
      budgetRange: body.budgetRange,
      contactPerson: body.contactPerson,
      phone: body.phone,
      country: body.country,
      city: body.city,
      address: body.address,
      zipCode: body.zipCode,
      companyWebsite: body.companyWebsite,
    })

    logger.info(`Buyer profile created for user ${userId}`)

    return NextResponse.json(profile, { status: 201 })
  } catch (error) {
    logger.error('Error creating buyer profile', { error })
    return NextResponse.json(
      { message: 'Failed to create profile' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify auth
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ message: 'User not found' }, { status: 401 })
    }

    const profile = await buyerService.getBuyerProfile(userId)

    return NextResponse.json(profile)
  } catch (error) {
    logger.error('Error fetching buyer profile', { error })
    return NextResponse.json(
      { message: 'Buyer profile not found' },
      { status: 404 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Verify auth
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ message: 'User not found' }, { status: 401 })
    }

    const body = await request.json()

    const profile = await buyerService.updateBuyerProfile(userId, body)

    logger.info(`Buyer profile updated for user ${userId}`)

    return NextResponse.json(profile)
  } catch (error) {
    logger.error('Error updating buyer profile', { error })
    return NextResponse.json(
      { message: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
