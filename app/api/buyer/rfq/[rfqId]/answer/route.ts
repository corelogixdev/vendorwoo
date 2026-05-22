import { NextRequest, NextResponse } from 'next/server'
import rfqService from '@/server/services/rfq.service'
import { logger } from '@/server/utils/logger'

export async function POST(
  request: NextRequest,
  { params }: { params: { rfqId: string } }
) {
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

    // Verify RFQ ownership
    const rfq = await rfqService.getRFQById(params.rfqId)
    if (rfq.buyerId !== userId) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()

    // Validate required fields
    if (!body.questionNo || !body.question || !body.answer) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    const answer = await rfqService.addAIAnswer(
      params.rfqId,
      body.questionNo,
      body.question,
      body.questionType || 'open_ended',
      body.answer,
      body.options
    )

    logger.info(`AI answer added to RFQ ${params.rfqId}`)

    return NextResponse.json(answer, { status: 201 })
  } catch (error) {
    logger.error('Error adding AI answer', { error })
    return NextResponse.json(
      { message: 'Failed to add answer' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { rfqId: string } }
) {
  try {
    // Verify auth
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const answers = await rfqService.getRFQAnswers(params.rfqId)

    return NextResponse.json(answers)
  } catch (error) {
    logger.error('Error fetching answers', { error })
    return NextResponse.json(
      { message: 'Failed to fetch answers' },
      { status: 500 }
    )
  }
}
