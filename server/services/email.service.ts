import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Verify transporter connection in development
if (process.env.NODE_ENV === 'development') {
  transporter.verify((error, success) => {
    if (error) {
      logger.warn('Email transporter verification failed:', error);
    } else {
      logger.info('Email transporter verified successfully');
    }
  });
}

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const FROM_EMAIL = process.env.SMTP_FROM || 'noreply@vendorwoo.com';

export const emailService = {
  /**
   * Send email verification email
   */
  async sendVerificationEmail(email: string, userId: string) {
    const verificationLink = `${FRONTEND_URL}/verify-email?userId=${userId}`;

    const htmlContent = `
      <h2>Welcome to VendorWoo!</h2>
      <p>Thank you for signing up. Please verify your email address to complete registration.</p>
      <p>
        <a href="${verificationLink}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">
          Verify Email
        </a>
      </p>
      <p>Or copy this link: ${verificationLink}</p>
      <p>This link expires in 24 hours.</p>
    `;

    return this.sendEmail(email, 'Verify Your Email', htmlContent);
  },

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetToken: string) {
    const resetLink = `${FRONTEND_URL}/reset-password?token=${resetToken}`;

    const htmlContent = `
      <h2>Password Reset Request</h2>
      <p>We received a request to reset your password. If you didn't make this request, you can ignore this email.</p>
      <p>
        <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">
          Reset Password
        </a>
      </p>
      <p>Or copy this link: ${resetLink}</p>
      <p>This link expires in 1 hour.</p>
    `;

    return this.sendEmail(email, 'Reset Your Password', htmlContent);
  },

  /**
   * Send RFQ submission confirmation to buyer
   */
  async sendRFQConfirmationEmail(buyerEmail: string, buyerName: string, rfqDetails: any) {
    const htmlContent = `
      <h2>RFQ Submitted Successfully</h2>
      <p>Hi ${buyerName},</p>
      <p>Thank you for submitting your RFQ on VendorWoo. We've received your request and our team is reviewing it.</p>
      <h3>RFQ Details:</h3>
      <ul>
        <li><strong>Reference No:</strong> ${rfqDetails.referenceNo}</li>
        <li><strong>Product:</strong> ${rfqDetails.productDescription}</li>
        <li><strong>Quantity:</strong> ${rfqDetails.quantityNeeded}</li>
        <li><strong>Estimated Value:</strong> $${rfqDetails.aiPriceEstimate}</li>
      </ul>
      <p>Expected timeline: Suppliers will be assigned within 24 hours, and quotes should arrive within 2-3 days.</p>
      <p>You can track your RFQ status in your dashboard.</p>
    `;

    return this.sendEmail(buyerEmail, 'RFQ Submitted - Reference: ' + rfqDetails.referenceNo, htmlContent);
  },

  /**
   * Send RFQ assigned notification to supplier
   */
  async sendRFQAssignmentEmail(supplierEmail: string, supplierName: string, rfqDetails: any) {
    const dashboardLink = `${FRONTEND_URL}/supplier/dashboard`;

    const htmlContent = `
      <h2>New RFQ Available</h2>
      <p>Hi ${supplierName},</p>
      <p>You have been selected to quote on a new RFQ request. Please review the details below:</p>
      <h3>RFQ Details:</h3>
      <ul>
        <li><strong>Reference No:</strong> ${rfqDetails.referenceNo}</li>
        <li><strong>Product Category:</strong> ${rfqDetails.productCategory}</li>
        <li><strong>Quantity:</strong> ${rfqDetails.quantityNeeded}</li>
        <li><strong>Budget Range:</strong> ${rfqDetails.budgetRange}</li>
        <li><strong>Delivery Timeline:</strong> ${rfqDetails.deliveryTimeline}</li>
      </ul>
      <p>Please submit your quote by <strong>${rfqDetails.quoteDeadline}</strong> to have the best chance of selection.</p>
      <p>
        <a href="${dashboardLink}" style="display: inline-block; padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px;">
          View in Dashboard
        </a>
      </p>
    `;

    return this.sendEmail(supplierEmail, 'New RFQ: ' + rfqDetails.referenceNo, htmlContent);
  },

  /**
   * Send quote selection notification to supplier
   */
  async sendQuoteSelectedEmail(supplierEmail: string, supplierName: string, rfqDetails: any) {
    const htmlContent = `
      <h2>Quote Selected!</h2>
      <p>Congratulations ${supplierName}!</p>
      <p>Your quote for RFQ <strong>${rfqDetails.referenceNo}</strong> has been selected by the buyer.</p>
      <h3>Next Steps:</h3>
      <ol>
        <li>The buyer will contact you directly to finalize the order</li>
        <li>You will receive payment terms and order details</li>
        <li>Prepare for production/shipment as agreed</li>
      </ol>
      <p>Best of luck with this order!</p>
    `;

    return this.sendEmail(supplierEmail, 'Quote Selected - ' + rfqDetails.referenceNo, htmlContent);
  },

  /**
   * Generic email sending function
   */
  async sendEmail(to: string, subject: string, htmlContent: string) {
    try {
      const mailOptions = {
        from: FROM_EMAIL,
        to,
        subject,
        html: `
          <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
              <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                ${htmlContent}
                <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                <p style="font-size: 12px; color: #999;">
                  This is an automated message from VendorWoo. Please do not reply to this email.
                </p>
              </div>
            </body>
          </html>
        `
      };

      await transporter.sendMail(mailOptions);
      logger.info(`Email sent successfully to: ${to}`);
    } catch (error) {
      logger.error(`Failed to send email to ${to}:`, error);
      throw error;
    }
  }
};
