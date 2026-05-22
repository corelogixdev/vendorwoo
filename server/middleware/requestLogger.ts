import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const { method, url, headers } = req;
  const userAgent = headers['user-agent'];

  // Log request
  logger.debug(`📥 [${method}] ${url}`, {
    userAgent,
    ip: req.ip
  });

  // Override res.json to log responses
  const originalJson = res.json.bind(res);
  res.json = function(body: any) {
    const duration = Date.now() - start;
    logger.debug(`📤 [${method}] ${url} - ${res.statusCode} (${duration}ms)`, {
      statusCode: res.statusCode,
      duration
    });
    return originalJson(body);
  };

  next();
};
