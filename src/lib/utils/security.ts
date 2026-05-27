import { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Create a new ratelimiter, that allows 10 requests per 10 seconds
// We use a fallback to an in-memory map if Redis is not configured (e.g., local dev without Redis).
// However, Upstash is recommended for production.
let ratelimit: Ratelimit | null = null;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, '10 s'),
    analytics: true,
  });
}

// In-memory fallback for local development without Upstash Redis
const localCache = new Map<string, { count: number; resetTime: number }>();

export async function checkRateLimit(req: NextRequest, identifier: string = 'ip'): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
  const id = identifier === 'ip' ? ip : identifier;

  if (ratelimit) {
    const { success, limit, remaining, reset } = await ratelimit.limit(id);
    return { success, limit, remaining, reset };
  }

  // --- Local In-Memory Fallback ---
  const now = Date.now();
  const windowMs = 10000; // 10 seconds
  const maxRequests = 10;

  let record = localCache.get(id);

  if (!record || record.resetTime < now) {
    record = { count: 1, resetTime: now + windowMs };
    localCache.set(id, record);
    return { success: true, limit: maxRequests, remaining: maxRequests - 1, reset: record.resetTime };
  }

  if (record.count >= maxRequests) {
    return { success: false, limit: maxRequests, remaining: 0, reset: record.resetTime };
  }

  record.count += 1;
  return { success: true, limit: maxRequests, remaining: maxRequests - record.count, reset: record.resetTime };
}

export function verifyVapiWebhook(req: NextRequest): boolean {
  // If VAPI_WEBHOOK_SECRET is not set, we assume we are not enforcing it (e.g. local dev).
  // In production, you MUST set VAPI_WEBHOOK_SECRET.
  const secret = process.env.VAPI_WEBHOOK_SECRET;
  if (!secret) {
    console.warn('[Security] VAPI_WEBHOOK_SECRET is not set. Webhook verification is bypassed. Do NOT do this in production.');
    return true;
  }

  const vapiSecretHeader = req.headers.get('x-vapi-secret');
  return vapiSecretHeader === secret;
}
