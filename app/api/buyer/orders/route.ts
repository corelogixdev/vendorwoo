import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/server/utils/logger';
import { verifyAuth } from '@/server/middleware/auth';
import { PaymentService } from '@/server/services/payment.service';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    logger.info('[Buyer API] Fetching orders', { userId: auth.userId });

    // Get orders using payment service
    const orders = await PaymentService.getBuyerOrders(auth.userId);

    // Format orders for response
    const formattedOrders = orders.map(order => ({
      id: order.id,
      rfqId: order.rfqId,
      status: order.status,
      totalAmount: parseFloat(order.totalAmount.toString()),
      createdAt: order.createdAt,
      paidAt: order.paidAt,
      items: order.items.map(item => ({
        id: item.id,
        quoteId: item.quoteId,
        supplierId: item.supplierId,
        supplierName: item.supplier.companyName,
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice.toString()),
        totalPrice: parseFloat(item.totalPrice.toString()),
      })),
    }));

    logger.info('[Buyer API] Orders fetched successfully', {
      count: formattedOrders.length,
    });

    return NextResponse.json({ orders: formattedOrders });
  } catch (error) {
    logger.error('[Buyer API] Error fetching orders', { error });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
