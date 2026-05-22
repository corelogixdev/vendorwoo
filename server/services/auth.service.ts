import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, UserRole } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../middleware/errorHandler';
import { emailService } from './email.service';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export interface RegisterInput {
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface TokenPayload {
  id: string;
  email: string;
  role: string;
}

export const authService = {
  /**
   * Register a new user
   */
  async register(input: RegisterInput) {
    const { email, password, role } = input;

    // Validate input
    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    if (password.length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role || 'BUYER'
      }
    });

    // Send verification email
    try {
      await emailService.sendVerificationEmail(user.email, user.id);
    } catch (error) {
      logger.error('Failed to send verification email', { email: user.email, error });
    }

    logger.info(`User registered: ${user.email} (${user.role})`);

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      message: 'Registration successful. Please check your email for verification.'
    };
  },

  /**
   * Login user
   */
  async login(input: LoginInput) {
    const { email, password } = input;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    // Generate tokens
    const tokens = this.generateTokens(user.id, user.email, user.role);

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: tokens.refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      }
    });

    logger.info(`User logged in: ${user.email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: '7d'
    };
  },

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string) {
    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    // Verify refresh token
    let decoded: any;
    try {
      decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET || 'secret');
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Check if token exists in database
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: refreshToken }
    });

    if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
      throw new AppError('Refresh token has expired', 401);
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Generate new access token
    const newAccessToken = this.generateAccessToken(user.id, user.email, user.role);

    return {
      accessToken: newAccessToken,
      expiresIn: '7d'
    };
  },

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string) {
    if (!email) {
      throw new AppError('Email is required', 400);
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    // Don't reveal if user exists or not (security)
    if (!user) {
      return {
        message: 'If an account exists, a password reset link has been sent to your email.'
      };
    }

    // Create password reset token
    const resetToken = uuidv4();
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        token: resetToken,
        expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000) // 1 hour
      }
    });

    // Send reset email
    try {
      await emailService.sendPasswordResetEmail(user.email, resetToken);
    } catch (error) {
      logger.error('Failed to send password reset email', { email: user.email, error });
    }

    logger.info(`Password reset requested for: ${user.email}`);

    return {
      message: 'If an account exists, a password reset link has been sent to your email.'
    };
  },

  /**
   * Reset password
   */
  async resetPassword(token: string, newPassword: string) {
    if (!token || !newPassword) {
      throw new AppError('Token and new password are required', 400);
    }

    if (newPassword.length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }

    // Find reset token
    const resetRecord = await prisma.passwordReset.findUnique({
      where: { token }
    });

    if (!resetRecord || resetRecord.expiresAt < new Date()) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: resetRecord.userId },
      data: { password: hashedPassword }
    });

    // Delete reset token
    await prisma.passwordReset.delete({
      where: { id: resetRecord.id }
    });

    logger.info(`Password reset for user: ${resetRecord.userId}`);

    return {
      message: 'Password has been reset successfully.'
    };
  },

  /**
   * Generate JWT tokens
   */
  generateTokens(userId: string, email: string, role: UserRole) {
    const accessToken = this.generateAccessToken(userId, email, role);
    const refreshToken = jwt.sign(
      { id: userId, email, role },
      process.env.REFRESH_TOKEN_SECRET || 'secret',
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '30d' }
    );

    return { accessToken, refreshToken };
  },

  /**
   * Generate access token only
   */
  generateAccessToken(userId: string, email: string, role: UserRole) {
    return jwt.sign(
      { id: userId, email, role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );
  }
};
