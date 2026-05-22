import * as Sentry from '@sentry/node';
import logger from './logger';

/**
 * Initialize error tracking with Sentry
 */
export function initializeSentry() {
  if (process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV || 'development',
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
      beforeSend(event) {
        // Filter out non-error events
        if (event.level !== 'error' && event.level !== 'fatal') {
          return null;
        }
        return event;
      },
    });

    logger.info('Sentry initialized', {
      environment: process.env.NODE_ENV,
    });
  }
}

/**
 * Performance monitoring utilities
 */
export const performanceMonitor = {
  /**
   * Measure execution time of async operations
   */
  async measureAsync<T>(
    name: string,
    fn: () => Promise<T>,
    thresholdMs: number = 1000
  ): Promise<T> {
    const start = process.hrtime.bigint();
    try {
      const result = await fn();
      const duration = Number(process.hrtime.bigint() - start) / 1_000_000;

      if (duration > thresholdMs) {
        logger.warn('Slow operation detected', {
          operation: name,
          duration: `${duration.toFixed(2)}ms`,
          threshold: `${thresholdMs}ms`,
        });
      } else {
        logger.debug(`Operation completed: ${name}`, {
          duration: `${duration.toFixed(2)}ms`,
        });
      }

      return result;
    } catch (error) {
      const duration = Number(process.hrtime.bigint() - start) / 1_000_000;
      logger.error('Operation failed', {
        operation: name,
        duration: `${duration.toFixed(2)}ms`,
        error,
      });
      throw error;
    }
  },

  /**
   * Create performance timing span
   */
  createSpan(name: string) {
    const start = Date.now();
    return {
      end: () => {
        const duration = Date.now() - start;
        logger.debug(`Span: ${name}`, { duration: `${duration}ms` });
        return duration;
      },
    };
  },
};

/**
 * Health check utilities
 */
export const healthCheck = {
  checks: new Map<string, () => Promise<boolean>>(),

  register(name: string, check: () => Promise<boolean>) {
    this.checks.set(name, check);
  },

  async run() {
    const results: Record<string, boolean> = {};
    const startTime = Date.now();

    for (const [name, check] of this.checks) {
      try {
        results[name] = await Promise.race([
          check(),
          new Promise<boolean>((_, reject) =>
            setTimeout(() => reject(new Error('Health check timeout')), 5000)
          ),
        ]);
      } catch (error) {
        logger.error('Health check failed', { check: name, error });
        results[name] = false;
      }
    }

    const duration = Date.now() - startTime;
    const allHealthy = Object.values(results).every((status) => status);

    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      checks: results,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    };
  },
};

/**
 * Metrics collection
 */
export const metrics = {
  counters: new Map<string, number>(),
  gauges: new Map<string, number>(),
  histograms: new Map<string, number[]>(),

  incrementCounter(name: string, value: number = 1) {
    const current = this.counters.get(name) || 0;
    this.counters.set(name, current + value);
  },

  setGauge(name: string, value: number) {
    this.gauges.set(name, value);
  },

  recordHistogram(name: string, value: number) {
    if (!this.histograms.has(name)) {
      this.histograms.set(name, []);
    }
    this.histograms.get(name)!.push(value);
  },

  getMetrics() {
    return {
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(this.gauges),
      histograms: Object.fromEntries(
        Array.from(this.histograms).map(([key, values]) => [
          key,
          {
            min: Math.min(...values),
            max: Math.max(...values),
            avg: values.reduce((a, b) => a + b, 0) / values.length,
            count: values.length,
          },
        ])
      ),
    };
  },

  reset() {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  },
};
