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
    const status = url.searchParams.get('status') || undefined
    const category = url.searchParams.get('category') || undefined
    const sortBy = url.searchParams.get('sortBy') || 'newest'
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '20')

    const filters = { status, category, sortBy, page, limit }
    const result = await AdminService.getRFQQueue(filters)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
