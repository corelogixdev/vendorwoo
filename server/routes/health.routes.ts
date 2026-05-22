import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/health
 * Basic health check
 */
router.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'VendorWoo API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

/**
 * GET /api/health/detailed
 * Detailed health check including database and services
 */
router.get('/detailed', async (req: Request, res: Response) => {
  try {
    // Check database connection
    const dbCheck = await prisma.$queryRaw`SELECT 1`;
    const dbConnected = dbCheck ? true : false;

    res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      services: {
        api: {
          status: 'up',
          uptime: process.uptime()
        },
        database: {
          status: dbConnected ? 'connected' : 'disconnected',
          type: 'MySQL'
        },
        email: {
          status: process.env.SMTP_HOST ? 'configured' : 'not_configured'
        }
      }
    });
  } catch (error) {
    logger.error('Health check failed', error);
    res.status(503).json({
      success: false,
      message: 'Service unavailable',
      error: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

export default router;
