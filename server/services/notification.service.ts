import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { EmailService } from './email.service';

const prisma = new PrismaClient();

export class NotificationService {
  /**
   * Create in-app notification
   */
  static async createNotification(
    userId: string,
    type: string,
    title: string,
    message: string,
    relatedId?: string,
  ) {
    try {
      logger.info('[Notification Service] Creating notification', {
        userId,
        type,
      });

      const notification = await prisma.notification.create({
        data: {
          userId,
          type,
          title,
          message,
          relatedId,
          read: false,
        },
      });

      return notification;
    } catch (error) {
      logger.error('[Notification Service] Error creating notification', {
        error,
      });
      throw error;
    }
  }

  /**
   * Send RFQ submission confirmation email
   */
  static async sendRFQSubmissionEmail(
    buyerEmail: string,
    buyerName: string,
    rfqRefNo: string,
    productCategory: string,
  ) {
    try {
      logger.info('[Notification Service] Sending RFQ submission email', {
        email: buyerEmail,
        rfqRefNo,
      });

      const emailBody = `
        <h2>Your RFQ has been submitted successfully</h2>
        <p>Dear ${buyerName},</p>
        <p>Thank you for submitting your Request for Quote (RFQ).</p>
        
        <p><strong>RFQ Details:</strong></p>
        <ul>
          <li>Reference Number: ${rfqRefNo}</li>
          <li>Product Category: ${productCategory}</li>
          <li>Status: Under Admin Review</li>
          <li>Expected Timeline: We will send your RFQ to relevant suppliers within 24 hours</li>
        </ul>
        
        <p>You will receive email notifications when:</p>
        <ul>
          <li>Suppliers are assigned to your RFQ</li>
          <li>Quotes are received from suppliers</li>
          <li>New updates become available</li>
        </ul>
        
        <p>You can track your RFQ status anytime in your buyer dashboard.</p>
        <p>Best regards,<br/>VendorWoo Team</p>
      `;

      await EmailService.sendEmail(
        buyerEmail,
        'RFQ Submitted Successfully',
        emailBody,
      );

      logger.info('[Notification Service] RFQ submission email sent');
    } catch (error) {
      logger.error('[Notification Service] Error sending RFQ submission email', {
        error,
      });
    }
  }

  /**
   * Send RFQ assignment notification to supplier
   */
  static async sendRFQAssignmentEmail(
    supplierEmail: string,
    supplierName: string,
    rfqRefNo: string,
    productCategory: string,
    quantityNeeded: number,
  ) {
    try {
      logger.info('[Notification Service] Sending RFQ assignment email', {
        email: supplierEmail,
        rfqRefNo,
      });

      const emailBody = `
        <h2>New RFQ Assigned to You</h2>
        <p>Dear ${supplierName},</p>
        <p>A new Request for Quote (RFQ) has been assigned to you.</p>
        
        <p><strong>RFQ Details:</strong></p>
        <ul>
          <li>Reference Number: ${rfqRefNo}</li>
          <li>Product Category: ${productCategory}</li>
          <li>Quantity: ${quantityNeeded} units</li>
          <li>Deadline: 72 hours to submit your quote</li>
        </ul>
        
        <p>Please review the complete RFQ details in your supplier dashboard and submit your quote before the deadline.</p>
        <p>To submit your quote, log in to your VendorWoo account and navigate to the RFQ details page.</p>
        
        <p>Best regards,<br/>VendorWoo Team</p>
      `;

      await EmailService.sendEmail(
        supplierEmail,
        `New RFQ: ${rfqRefNo}`,
        emailBody,
      );

      logger.info('[Notification Service] RFQ assignment email sent');
    } catch (error) {
      logger.error('[Notification Service] Error sending RFQ assignment email', {
        error,
      });
    }
  }

  /**
   * Send quote submission confirmation
   */
  static async sendQuoteSubmissionEmail(
    buyerEmail: string,
    buyerName: string,
    supplierName: string,
    rfqRefNo: string,
    totalPrice: number,
  ) {
    try {
      logger.info('[Notification Service] Sending quote submission email', {
        email: buyerEmail,
        rfqRefNo,
      });

      const emailBody = `
        <h2>Quote Received</h2>
        <p>Dear ${buyerName},</p>
        <p>A new quote has been received for your RFQ.</p>
        
        <p><strong>Quote Details:</strong></p>
        <ul>
          <li>RFQ Reference: ${rfqRefNo}</li>
          <li>Supplier: ${supplierName}</li>
          <li>Total Price: \$${totalPrice.toFixed(2)}</li>
        </ul>
        
        <p>Please log in to your buyer dashboard to review and compare quotes from all suppliers.</p>
        
        <p>Best regards,<br/>VendorWoo Team</p>
      `;

      await EmailService.sendEmail(
        buyerEmail,
        `New Quote Received for RFQ ${rfqRefNo}`,
        emailBody,
      );

      logger.info('[Notification Service] Quote submission email sent');
    } catch (error) {
      logger.error('[Notification Service] Error sending quote submission email', {
        error,
      });
    }
  }

  /**
   * Get user notifications
   */
  static async getUserNotifications(userId: string, limit = 10) {
    try {
      logger.info('[Notification Service] Fetching user notifications', {
        userId,
        limit,
      });

      const notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      return notifications;
    } catch (error) {
      logger.error('[Notification Service] Error fetching notifications', {
        error,
      });
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string) {
    try {
      logger.info('[Notification Service] Marking notification as read', {
        notificationId,
      });

      const notification = await prisma.notification.update({
        where: { id: notificationId },
        data: { read: true },
      });

      return notification;
    } catch (error) {
      logger.error('[Notification Service] Error marking as read', { error });
      throw error;
    }
  }
}
