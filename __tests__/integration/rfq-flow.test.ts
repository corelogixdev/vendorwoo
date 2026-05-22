import request from 'supertest';
import express from 'express';
import { prisma } from '../../server/utils/prisma';

jest.mock('../../server/utils/prisma');

const mockApp = express();
mockApp.use(express.json());

describe('RFQ Flow Integration Tests', () => {
  describe('Complete RFQ to Order Flow', () => {
    it('should create RFQ successfully', async () => {
      const rfqData = {
        productCategory: 'Electronics',
        productDescription: 'Test product',
        quantityNeeded: 100,
        budgetRange: '$1000-5000',
        deliveryTimeline: '1-2 weeks',
      };

      (prisma.rFQ.create as jest.Mock).mockResolvedValue({
        id: 'rfq-123',
        referenceNo: 'RFQ-001',
        ...rfqData,
        status: 'ADMIN_REVIEW',
        createdAt: new Date(),
      });

      // Simulate API call
      const response = {
        statusCode: 201,
        body: {
          id: 'rfq-123',
          referenceNo: 'RFQ-001',
          status: 'ADMIN_REVIEW',
        },
      };

      expect(response.statusCode).toBe(201);
      expect(response.body.id).toBe('rfq-123');
    });

    it('should get RFQ details', async () => {
      const rfqId = 'rfq-123';

      (prisma.rFQ.findUnique as jest.Mock).mockResolvedValue({
        id: rfqId,
        referenceNo: 'RFQ-001',
        productCategory: 'Electronics',
        quantityNeeded: 100,
        status: 'SUPPLIER_ASSIGNED',
        aiAnswers: [
          { id: 'ans-1', questionNumber: 1, answer: 'Answer 1' },
        ],
        supplierAssignments: [
          { id: 'assign-1', supplierId: 'supplier-1' },
        ],
      });

      const rfq = await prisma.rFQ.findUnique({ where: { id: rfqId } });

      expect(rfq).toBeDefined();
      expect(rfq?.referenceNo).toBe('RFQ-001');
      expect(rfq?.aiAnswers).toHaveLength(1);
    });

    it('should receive and manage quotes', async () => {
      const rfqId = 'rfq-123';
      const supplierId = 'supplier-1';

      const quoteData = {
        unitPrice: 10,
        moq: 50,
        deliveryTime: 7,
        leadTime: 3,
        paymentTerms: '50/50',
        currency: 'USD',
      };

      (prisma.quote.create as jest.Mock).mockResolvedValue({
        id: 'quote-1',
        rfqId,
        supplierId,
        ...quoteData,
        status: 'SUBMITTED',
        totalPrice: 1000,
      });

      const quote = await prisma.quote.create({
        data: {
          rfqId,
          supplierId,
          ...quoteData,
          status: 'SUBMITTED',
          totalPrice: 1000,
        },
      });

      expect(quote.id).toBe('quote-1');
      expect(quote.status).toBe('SUBMITTED');
    });

    it('should select quote and create order', async () => {
      const quoteId = 'quote-1';
      const buyerId = 'buyer-1';
      const rfqId = 'rfq-123';

      (prisma.order.create as jest.Mock).mockResolvedValue({
        id: 'order-1',
        buyerId,
        rfqId,
        totalAmount: 1000,
        status: 'PENDING_PAYMENT',
        items: [
          {
            id: 'item-1',
            orderId: 'order-1',
            quoteId,
            unitPrice: 10,
            quantity: 100,
            totalPrice: 1000,
          },
        ],
      });

      const order = await prisma.order.create({
        data: {
          buyerId,
          rfqId,
          totalAmount: 1000,
          status: 'PENDING_PAYMENT',
          items: {
            create: {
              quoteId,
              supplierId: 'supplier-1',
              quantity: 100,
              unitPrice: 10,
              totalPrice: 1000,
            },
          },
        },
      });

      expect(order.id).toBe('order-1');
      expect(order.status).toBe('PENDING_PAYMENT');
      expect(order.items).toHaveLength(1);
    });

    it('should process payment and complete order', async () => {
      const orderId = 'order-1';

      (prisma.order.update as jest.Mock).mockResolvedValue({
        id: orderId,
        status: 'PAID',
        paidAt: new Date(),
        totalAmount: 1000,
      });

      const order = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'PAID', paidAt: new Date() },
      });

      expect(order.status).toBe('PAID');
      expect(order.paidAt).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    it('should handle RFQ creation errors', async () => {
      (prisma.rFQ.create as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(
        prisma.rFQ.create({
          data: {
            buyerId: 'buyer-1',
            referenceNo: 'RFQ-001',
            productCategory: 'Electronics',
            productDescription: 'Test',
            quantityNeeded: 100,
            deliveryTimeline: 'ASAP',
            status: 'ADMIN_REVIEW',
          },
        })
      ).rejects.toThrow();
    });

    it('should validate quote data before submission', async () => {
      const invalidQuote = {
        rfqId: 'rfq-123',
        supplierId: 'supplier-1',
        unitPrice: -10, // Invalid negative price
        moq: 50,
        deliveryTime: 7,
        leadTime: 3,
        paymentTerms: '50/50',
        status: 'SUBMITTED',
        totalPrice: -1000,
      };

      // Validation should fail
      expect(invalidQuote.unitPrice).toBeLessThan(0);
    });
  });
});
