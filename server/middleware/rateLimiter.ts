import { Request, Response, NextFunction } from 'express';
import { redis } from '../utils/redis';
import logger from '../utils/logger';

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
  message: string;
}

/**
 * Rate limiter middleware using Redis
 * Prevents brute force attacks and API abuse
 */
export const createRateLimiter = (options: RateLimitOptions) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const identifier = req.ip || req.socket.remoteAddress || 'unknown';
      const key = `rate-limit:${identifier}:${req.path}`;

      const current = await redis.incr(key);

      if (current === 1) {
        await redis.expire(key, Math.ceil(options.windowMs / 1000));
      }

      res.setHeader('X-RateLimit-Limit', options.maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, options.maxRequests - current));

      if (current > options.maxRequests) {
        logger.warn('Rate limit exceeded', {
          identifier,
          path: req.path,
          requests: current,
        });

        return res.status(429).json({
          error: 'Too many requests',
          message: options.message,
          retryAfter: options.windowMs / 1000,
        });
      }

      next();
    } catch (error) {
      logger.error('Rate limiter error', { error });
      // On error, allow request to proceed but log it
      next();
    }
  };
};

/**
 * Per-endpoint rate limiters
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 attempts
  message: 'Too many login attempts, please try again later',
});

export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute
  message: 'Too many API requests, please slow down',
});

export const checkoutRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10, // 10 checkouts per minute
  message: 'Too many checkout attempts',
});
