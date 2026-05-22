import { prisma } from '@/lib/prisma'
import { AppError } from '@/server/middleware/errorHandler'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  req: NextRequest,
  { params }: { params: { rfqId: string } }
) {
  try {
    const rfq = await prisma.rFQ.findUnique({
      where: { id: params.rfqId },
      include: {
        buyer: { select: { companyName: true, country: true } },
        priceEstimate: true,
        aiAnswers: true
      }
    })

    if (!rfq) {
      throw new AppError('RFQ not found', 404)
    }

    return NextResponse.json(rfq)
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode })
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
