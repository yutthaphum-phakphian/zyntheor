import assert from 'node:assert/strict';
import { SlidingWindowRateLimiter } from '../lib/RateLimitMiddleware.ts';

const limiter = new SlidingWindowRateLimiter();
const rule = { windowMs: 1_000, max: 2 };

const first = limiter.consume('peer-a:POST:/api/auth/login', rule, 10_000);
assert.equal(first.allowed, true);
assert.equal(first.remaining, 1);

const second = limiter.consume('peer-a:POST:/api/auth/login', rule, 10_100);
assert.equal(second.allowed, true);
assert.equal(second.remaining, 0);

const blocked = limiter.consume('peer-a:POST:/api/auth/login', rule, 10_200);
assert.equal(blocked.allowed, false);
assert.ok(blocked.retryAfterSeconds >= 1);

limiter.recordBlocked({
  timestamp: new Date(10_200).toISOString(),
  ip: 'peer-a',
  route: '/api/auth/login',
  method: 'POST',
  limit: 2,
  windowMs: 1_000
});
assert.equal(limiter.snapshot().length, 1);

const afterWindow = limiter.consume('peer-a:POST:/api/auth/login', rule, 11_001);
assert.equal(afterWindow.allowed, true);
assert.equal(afterWindow.remaining, 1);

console.log('Rate limiter unit tests: 5 assertions passed');
