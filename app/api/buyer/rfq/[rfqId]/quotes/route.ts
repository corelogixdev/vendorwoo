import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { logger } from '@/server/utils/logger';
import { verifyAuth } from '@/server/middleware/auth';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { rfqId: string } }
) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rfqId = params.rfqId;

    logger.info('[Buyer API] Fetching quotes for comparison', { rfqId });

    // Get the RFQ
    const rfq = await prisma.rFQ.findUnique({
      where: { id: rfqId },
      include: { buyer: true },
    });

    if (!rfq) {
      return NextResponse.json({ error: 'RFQ not found' }, { status: 404 });
    }

    // Verify ownership
    if (rfq.buyerId !== auth.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get all quotes for this RFQ
    const quotes = await prisma.quote.findMany({
      where: {
        rfqId,
        status: { in: ['SUBMITTED', 'SELECTED'] },
      },
      include: {
        supplier: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Format quotes for response
    const formattedQuotes = quotes.map(quote => ({
      id: quote.id,
      supplierId: quote.supplierId,
      supplierName: quote.supplier.companyName,
      unitPrice: parseFloat(quote.unitPrice.toString()),
      moq: quote.moq,
      deliveryTime: quote.deliveryTime,
      leadTime: quote.leadTime,
      certifications: quote.certifications ? JSON.parse(quote.certifications) : [],
      paymentTerms: quote.paymentTerms,
      warrantyPeriod: quote.warrantyPeriod,
      notes: quote.notes,
      quantity: rfq.quantityNeeded,
    }));

    logger.info('[Buyer API] Quotes fetched successfully', {
      rfqId,
      count: formattedQuotes.length,
    });

    return NextResponse.json({ quotes: formattedQuotes });
  } catch (error) {
    logger.error('[Buyer API] Error fetching quotes', { error });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
