import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/server/utils/logger';
import { verifyAuth } from '@/server/middleware/auth';
import { PaymentService } from '@/server/services/payment.service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    logger.info('[Supplier API] Fetching orders', { userId: auth.userId });

    // Get supplier profile
    const supplier = await prisma.supplierProfile.findUnique({
      where: { userId: auth.userId },
    });

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier profile not found' }, { status: 404 });
    }

    // Get supplier's order items using payment service
    const orderItems = await PaymentService.getSupplierOrders(supplier.id);

    // Format for response
    const formattedOrders = orderItems.map(item => ({
      id: item.id,
      quoteId: item.quoteId,
      quantity: item.quantity,
      unitPrice: parseFloat(item.unitPrice.toString()),
      totalPrice: parseFloat(item.totalPrice.toString()),
      buyerName: item.order.buyer.companyName,
      orderStatus: item.order.status,
      createdAt: item.createdAt,
    }));

    logger.info('[Supplier API] Orders fetched successfully', {
      count: formattedOrders.length,
    });

    return NextResponse.json({ orders: formattedOrders });
  } catch (error) {
    logger.error('[Supplier API] Error fetching orders', { error });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
