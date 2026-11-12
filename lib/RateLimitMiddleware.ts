import type { NextFunction, Request, RequestHandler, Response } from 'express';

export interface RateLimitRule {
  windowMs: number;
  max: number;
}

export interface RateLimitEvent {
  timestamp: string;
  ip: string;
  route: string;
  method: string;
  limit: number;
  windowMs: number;
}

interface Bucket {
  startedAt: number;
  hits: number;
}

const DEFAULT_EVENT_LIMIT = 200;

/**
 * Small dependency-free sliding-window limiter for the local sovereign API.
 * It fails closed for abusive bursts and never trusts a client-provided identity
 * header for the key; the transport peer address is used instead.
 */
export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly events: RateLimitEvent[] = [];

  constructor(private readonly eventLimit = DEFAULT_EVENT_LIMIT) {}

  consume(key: string, rule: RateLimitRule, now = Date.now()): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
    const current = this.buckets.get(key);
    if (!current || now - current.startedAt >= rule.windowMs) {
      this.buckets.set(key, { startedAt: now, hits: 1 });
      return { allowed: true, remaining: Math.max(0, rule.max - 1), retryAfterSeconds: 0 };
    }

    current.hits += 1;
    const remaining = Math.max(0, rule.max - current.hits);
    const retryAfterSeconds = Math.max(1, Math.ceil((current.startedAt + rule.windowMs - now) / 1000));
    return { allowed: current.hits <= rule.max, remaining, retryAfterSeconds };
  }

  recordBlocked(event: RateLimitEvent): void {
    this.events.push(event);
    while (this.events.length > this.eventLimit) this.events.shift();
  }

  snapshot(): RateLimitEvent[] {
    return this.events.slice().reverse();
  }

  reset(): void {
    this.buckets.clear();
    this.events.length = 0;
  }
}

export interface RateLimitMiddlewareOptions {
  defaultRule?: RateLimitRule;
  resolveRule?: (req: Request) => RateLimitRule;
  onBlocked?: (event: RateLimitEvent) => void;
  limiter?: SlidingWindowRateLimiter;
}

function requestIp(req: Request): string {
  // Do not trust X-Forwarded-For in this local-first server. A trusted proxy
  // can be introduced later as an explicit deployment configuration.
  return req.socket.remoteAddress || 'unknown-peer';
}

export function createRateLimitMiddleware(options: RateLimitMiddlewareOptions = {}): RequestHandler {
  const limiter = options.limiter || new SlidingWindowRateLimiter();
  const defaultRule = options.defaultRule || { windowMs: 60_000, max: 120 };
  const resolveRule = options.resolveRule || ((req: Request) => {
    if (req.path === '/auth/login') return { windowMs: 60_000, max: 10 };
    if (req.path === '/identity/issue-token') return { windowMs: 60_000, max: 20 };
    return defaultRule;
  });

  return (req: Request, res: Response, next: NextFunction) => {
    const rule = resolveRule(req);
    const key = `${requestIp(req)}:${req.method}:${req.path}`;
    const result = limiter.consume(key, rule);
    res.setHeader('X-RateLimit-Limit', String(rule.max));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));

    if (!result.allowed) {
      const event: RateLimitEvent = {
        timestamp: new Date().toISOString(),
        ip: requestIp(req),
        route: req.path,
        method: req.method,
        limit: rule.max,
        windowMs: rule.windowMs
      };
      limiter.recordBlocked(event);
      options.onBlocked?.(event);
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
      res.status(429).json({
        success: false,
        error: 'RATE_LIMITED',
        message: 'Request rate exceeded. Retry after the indicated interval.',
        retryAfterSeconds: result.retryAfterSeconds
      });
      return;
    }

    next();
  };
}
