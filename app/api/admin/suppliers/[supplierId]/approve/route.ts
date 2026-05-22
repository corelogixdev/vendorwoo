import { AdminService } from '@/server/services/admin.service'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  req: NextRequest,
  { params }: { params: { supplierId: string } }
) {
  try {
    const adminRole = req.headers.get('x-user-role')
    if (adminRole !== 'ADMIN') {
      throw new AppError('Unauthorized', 403)
    }

    const supplier = await AdminService.approveSupplier(params.supplierId)
    return NextResponse.json(supplier)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
