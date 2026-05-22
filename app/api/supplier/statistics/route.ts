import { SupplierService } from '@/server/services/supplier.service'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const supplierId = req.headers.get('x-user-id')
    if (!supplierId) {
      throw new AppError('Unauthorized', 401)
    }

    const stats = await SupplierService.getSupplierStatistics(supplierId)
    return NextResponse.json(stats)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
