import { NextRequest, NextResponse } from 'next/server'
import rfqService from '@/server/services/rfq.service'
import { logger } from '@/server/utils/logger'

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

    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ message: 'User not found' }, { status: 401 })
    }

    const rfq = await rfqService.getRFQById(params.rfqId)

    // Verify ownership
    if (rfq.buyerId !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json(rfq)
  } catch (error) {
    logger.error('Error fetching RFQ details', { error })
    return NextResponse.json(
      { message: 'RFQ not found' },
      { status: 404 }
    )
  }
}
