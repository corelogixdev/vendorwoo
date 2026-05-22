import { AdminService } from '@/server/services/admin.service'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const adminRole = req.headers.get('x-user-role')
    if (adminRole !== 'ADMIN') {
      throw new AppError('Unauthorized', 403)
    }

    const body = await req.json()
    const { rfqId, supplierIds } = body

    if (!rfqId || !supplierIds || !Array.isArray(supplierIds)) {
      throw new AppError('Invalid request body', 400)
    }

    const assignments = await AdminService.assignSuppliersToRFQ(rfqId, supplierIds)
    return NextResponse.json(assignments, { status: 201 })
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const adminRole = req.headers.get('x-user-role')
    if (adminRole !== 'ADMIN') {
      throw new AppError('Unauthorized', 403)
    }

    const url = new URL(req.url)
    const rfqId = url.searchParams.get('rfqId')

    if (!rfqId) {
      throw new AppError('RFQ ID is required', 400)
    }

    const suppliers = await AdminService.getAvailableSuppliersForRFQ(rfqId)
    return NextResponse.json(suppliers)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
