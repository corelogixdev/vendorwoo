import Stripe from 'stripe';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-04-10',
});

const prisma = new PrismaClient();

export class PaymentService {
  /**
   * Create a checkout session for an order
   */
  static async createCheckoutSession(
    quotes: Array<{
      id: string;
      supplierId: string;
      unitPrice: number;
      quantity: number;
      supplierName: string;
    }>,
    buyerEmail: string,
    rfqId: string,
  ) {
    try {
      logger.info('[Payment Service] Creating checkout session', {
        rfqId,
        quoteCount: quotes.length,
      });

      const lineItems = quotes.map((quote) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Quote from ${quote.supplierName}`,
            description: `${quote.quantity} units @ $${quote.unitPrice}/unit`,
          },
          unit_amount: Math.round(quote.unitPrice * 100), // Stripe uses cents
        },
        quantity: quote.quantity,
      }));

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        customer_email: buyerEmail,
        success_url: `${process.env.FRONTEND_URL}/buyer/order/{CHECKOUT_SESSION_ID}/success`,
        cancel_url: `${process.env.FRONTEND_URL}/buyer/rfq/${rfqId}/quotes`,
        metadata: {
          rfqId,
          quotes: JSON.stringify(quotes.map((q) => q.id)),
        },
      });

      logger.info('[Payment Service] Checkout session created', {
        sessionId: session.id,
      });

      return session;
    } catch (error) {
      logger.error('[Payment Service] Error creating checkout session', {
        error,
      });
      throw error;
    }
  }

  /**
   * Retrieve checkout session
   */
  static async getCheckoutSession(sessionId: string) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      return session;
    } catch (error) {
      logger.error('[Payment Service] Error retrieving session', { error });
      throw error;
    }
  }

  /**
   * Create order from successful payment
   */
  static async createOrderFromPayment(
    buyerId: string,
    quoteIds: string[],
    sessionId: string,
    totalAmount: number,
  ) {
    try {
      logger.info('[Payment Service] Creating order from payment', {
        buyerId,
        quoteCount: quoteIds.length,
      });

      // Get the selected quotes
      const quotes = await prisma.quote.findMany({
        where: { id: { in: quoteIds } },
        include: { rfq: true, supplier: true },
      });

      if (quotes.length === 0) {
        throw new Error('No quotes found for order');
      }

      // Create order
      const order = await prisma.order.create({
        data: {
          buyerId,
          rfqId: quotes[0].rfqId,
          status: 'PENDING_PAYMENT',
          totalAmount,
          stripeSessionId: sessionId,
          items: {
            create: quotes.map((quote) => ({
              quoteId: quote.id,
              supplierId: quote.supplierId,
              quantity: quote.quantity,
              unitPrice: quote.unitPrice,
              totalPrice: quote.totalPrice,
            })),
          },
        },
        include: { items: true },
      });

      // Update RFQ status
      await prisma.rFQ.update({
        where: { id: quotes[0].rfqId },
        data: { status: 'QUOTE_SELECTED' },
      });

      logger.info('[Payment Service] Order created successfully', {
        orderId: order.id,
      });

      return order;
    } catch (error) {
      logger.error('[Payment Service] Error creating order', { error });
      throw error;
    }
  }

  /**
   * Update order status after successful payment
   */
  static async updateOrderPaymentStatus(
    orderId: string,
    status: 'PAID' | 'FAILED' | 'REFUNDED',
  ) {
    try {
      logger.info('[Payment Service] Updating order payment status', {
        orderId,
        status,
      });

      const order = await prisma.order.update({
        where: { id: orderId },
        data: {
          status: status === 'PAID' ? 'PAID' : 'PAYMENT_FAILED',
          paidAt: status === 'PAID' ? new Date() : null,
        },
        include: { items: true },
      });

      logger.info('[Payment Service] Order status updated', { orderId });
      return order;
    } catch (error) {
      logger.error('[Payment Service] Error updating order status', { error });
      throw error;
    }
  }

  /**
   * Get order by ID
   */
  static async getOrder(orderId: string) {
    try {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          items: {
            include: {
              quote: true,
              supplier: true,
            },
          },
          buyer: true,
          rfq: true,
        },
      });

      return order;
    } catch (error) {
      logger.error('[Payment Service] Error fetching order', { error });
      throw error;
    }
  }

  /**
   * Get buyer orders
   */
  static async getBuyerOrders(buyerId: string) {
    try {
      const orders = await prisma.order.findMany({
        where: { buyerId },
        include: {
          items: {
            include: {
              supplier: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return orders;
    } catch (error) {
      logger.error('[Payment Service] Error fetching buyer orders', { error });
      throw error;
    }
  }

  /**
   * Get supplier orders
   */
  static async getSupplierOrders(supplierId: string) {
    try {
      const orderItems = await prisma.orderItem.findMany({
        where: { supplierId },
        include: {
          order: {
            include: { buyer: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return orderItems;
    } catch (error) {
      logger.error('[Payment Service] Error fetching supplier orders', { error });
      throw error;
    }
  }
}
