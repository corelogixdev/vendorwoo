import { SupplierService } from '@/server/services/supplier.service'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  req: NextRequest,
  { params }: { params: { rfqId: string } }
) {
  try {
    const supplierId = req.headers.get('x-user-id')
    if (!supplierId) {
      throw new AppError('Unauthorized', 401)
    }

    const body = await req.json()
    const quote = await SupplierService.submitQuote(supplierId, params.rfqId, body)
    return NextResponse.json(quote, { status: 201 })
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
