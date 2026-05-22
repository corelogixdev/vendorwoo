import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/server/middleware/auth'
import rfqService from '@/server/services/rfq.service'
import { logger } from '@/server/utils/logger'

export async function POST(request: NextRequest) {
  try {
    // Verify auth
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    // For now, we'll extract userId from header (in production, validate JWT)
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ message: 'User not found' }, { status: 401 })
    }

    const body = await request.json()

    // Validate required fields
    if (!body.productCategory || !body.productDescription || !body.quantityNeeded) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create RFQ
    const rfq = await rfqService.createRFQ({
      buyerId: userId,
      productCategory: body.productCategory,
      productDescription: body.productDescription,
      quantityNeeded: parseInt(body.quantityNeeded),
      budgetRange: body.budgetRange,
      deliveryTimeline: body.deliveryTimeline,
      specialRequirements: body.specialRequirements,
    })

    logger.info(`RFQ created by user ${userId}`, { rfqId: rfq.id })

    return NextResponse.json(rfq, { status: 201 })
  } catch (error) {
    logger.error('Error creating RFQ', { error })
    return NextResponse.json(
      { message: 'Failed to create RFQ' },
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

    // Get query params
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Get buyer RFQs
    const result = await rfqService.getBuyerRFQs(userId, limit, offset)

    return NextResponse.json(result)
  } catch (error) {
    logger.error('Error fetching RFQs', { error })
    return NextResponse.json(
      { message: 'Failed to fetch RFQs' },
      { status: 500 }
    )
  }
}
