import { SupplierService } from '@/server/services/supplier.service'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const supplierId = req.headers.get('x-user-id')
    if (!supplierId) {
      throw new AppError('Unauthorized', 401)
    }

    const url = new URL(req.url)
    const category = url.searchParams.get('category') || undefined

    const filters = category ? { category } : undefined
    const rfqs = await SupplierService.getAvailableRFQs(supplierId, filters)
    return NextResponse.json(rfqs)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
