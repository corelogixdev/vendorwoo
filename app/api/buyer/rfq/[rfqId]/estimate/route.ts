import { NextRequest, NextResponse } from 'next/server'
import rfqService from '@/server/services/rfq.service'
import { logger } from '@/server/utils/logger'

export async function POST(
  request: NextRequest,
  { params }: { params: { rfqId: string } }
) {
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

    // Verify RFQ ownership
    const rfq = await rfqService.getRFQById(params.rfqId)
    if (rfq.buyerId !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()

    // Validate required fields
    if (!body.estimatedUnitPrice || !body.estimatedTotalPrice || body.confidenceScore === undefined) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    const estimate = await rfqService.setPriceEstimate(
      params.rfqId,
      parseFloat(body.estimatedUnitPrice),
      parseFloat(body.estimatedTotalPrice),
      parseInt(body.confidenceScore),
      body.comparableSources || 0,
      body.reasoning
    )

    logger.info(`Price estimate set for RFQ ${params.rfqId}`)

    return NextResponse.json(estimate, { status: 201 })
  } catch (error) {
    logger.error('Error setting price estimate', { error })
    return NextResponse.json(
      { message: 'Failed to set price estimate' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { rfqId: string } }
) {
  try {
    // Verify auth
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const estimate = await rfqService.getPriceEstimate(params.rfqId)

    if (!estimate) {
      return NextResponse.json(
        { message: 'Price estimate not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(estimate)
  } catch (error) {
    logger.error('Error fetching price estimate', { error })
    return NextResponse.json(
      { message: 'Failed to fetch price estimate' },
      { status: 500 }
    )
  }
}
