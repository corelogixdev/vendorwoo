import { NextRequest, NextResponse } from 'next/server'
import buyerService from '@/server/services/buyer.service'
import { logger } from '@/server/utils/logger'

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

    const statistics = await buyerService.getBuyerStatistics(userId)

    return NextResponse.json(statistics)
  } catch (error) {
    logger.error('Error fetching buyer statistics', { error })
    return NextResponse.json(
      { message: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}
