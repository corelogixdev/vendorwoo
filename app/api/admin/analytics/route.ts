import { AdminService } from '@/server/services/admin.service'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const adminRole = req.headers.get('x-user-role')
    if (adminRole !== 'ADMIN') {
      throw new AppError('Unauthorized', 403)
    }

    const url = new URL(req.url)
    const period = (url.searchParams.get('period') || 'monthly') as 'daily' | 'weekly' | 'monthly'

    const analytics = await AdminService.getAnalytics(period)
    return NextResponse.json(analytics)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
