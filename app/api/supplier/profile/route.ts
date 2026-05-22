import { SupplierService } from '@/server/services/supplier.service'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      throw new AppError('Unauthorized', 401)
    }

    const body = await req.json()
    const profile = await SupplierService.createOrUpdateProfile(userId, body)
    return NextResponse.json(profile)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      throw new AppError('Unauthorized', 401)
    }

    const profile = await SupplierService.getProfileByUserId(userId)
    return NextResponse.json(profile)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
