import compression from 'compression';
import { Request, Response, NextFunction } from 'express';

/**
 * Compression middleware for gzip/deflate encoding
 * Reduces response size for better performance
 */
export const compressionMiddleware = compression({
  level: 6, // Balance between compression ratio and speed
  threshold: 1024, // Only compress responses > 1KB
  filter: (req: Request, res: Response) => {
    // Skip compression for certain content types
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
});

/**
 * Cache control headers middleware
 * Implements strategic caching for different response types
 */
export const cacheControlMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // API responses: No cache
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  // Static assets: Long cache
  else if (
    req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|woff|woff2|ttf|svg)$/)
  ) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
  // HTML: Short cache with revalidation
  else {
    res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
  }

  next();
};
