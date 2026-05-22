import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/server/utils/logger';
import { verifyAuth } from '@/server/middleware/auth';
import { PaymentService } from '@/server/services/payment.service';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { rfqId, quoteIds } = body;

    logger.info('[Buyer API] Creating checkout session', {
      rfqId,
      quoteCount: quoteIds.length,
    });

    // Get buyer profile and email
    const buyer = await prisma.buyerProfile.findUnique({
      where: { userId: auth.userId },
      include: { user: true },
    });

    if (!buyer) {
      return NextResponse.json({ error: 'Buyer profile not found' }, { status: 404 });
    }

    // Get the quotes
    const quotes = await prisma.quote.findMany({
      where: { id: { in: quoteIds } },
      include: { supplier: true },
    });

    if (quotes.length === 0) {
      return NextResponse.json({ error: 'No quotes found' }, { status: 404 });
    }

    // Create checkout session
    const stripeSession = await PaymentService.createCheckoutSession(
      quotes.map(q => ({
        id: q.id,
        supplierId: q.supplierId,
        unitPrice: parseFloat(q.unitPrice.toString()),
        quantity: 1, // For now, 1 represents the whole quote
        supplierName: q.supplier.companyName,
      })),
      buyer.user.email,
      rfqId
    );

    logger.info('[Buyer API] Checkout session created', {
      sessionId: stripeSession.id,
    });

    return NextResponse.json({ 
      sessionUrl: stripeSession.url,
      sessionId: stripeSession.id 
    });
  } catch (error) {
    logger.error('[Buyer API] Error creating checkout session', { error });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
