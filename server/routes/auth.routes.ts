import { Router, Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post(
  '/register',
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password, role } = req.body;

    const result = await authService.register({
      email,
      password,
      role: role || 'BUYER'
    });

    res.status(201).json({
      success: true,
      message: result.message,
      data: {
        id: result.id,
        email: result.email,
        role: result.role
      }
    });
  })
);

/**
 * POST /api/auth/login
 * Login user and get JWT token
 */
router.post(
  '/login',
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const result = await authService.login({
      email,
      password
    });

    // Set refresh token as HTTP-only cookie (optional but recommended)
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  })
);

/**
 * POST /api/auth/refresh-token
 * Refresh access token using refresh token
 */
router.post(
  '/refresh-token',
  asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    const result = await authService.refreshToken(refreshToken);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: result
    });
  })
);

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
router.post(
  '/forgot-password',
  asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;

    if (!email) {
      throw new AppError('Email is required', 400);
    }

    const result = await authService.requestPasswordReset(email);

    res.status(200).json({
      success: true,
      message: result.message
    });
  })
);

/**
 * POST /api/auth/reset-password
 * Reset password using reset token
 */
router.post(
  '/reset-password',
  asyncHandler(async (req: Request, res: Response) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      throw new AppError('Token and new password are required', 400);
    }

    const result = await authService.resetPassword(token, newPassword);

    res.status(200).json({
      success: true,
      message: result.message
    });
  })
);

/**
 * GET /api/auth/verify-email/:userId
 * Verify user email (placeholder - actual implementation would use token)
 */
router.get(
  '/verify-email/:userId',
  asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;

    if (!userId) {
      throw new AppError('User ID is required', 400);
    }

    // TODO: Implement email verification with token in Phase 2
    logger.info(`Email verification request for user: ${userId}`);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully'
    });
  })
);

export default router;
