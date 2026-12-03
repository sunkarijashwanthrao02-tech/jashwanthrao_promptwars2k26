import { createHash } from 'node:crypto';
import type { z } from 'zod';

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

interface RetryOptions {
  retries?: number;
  timeoutMs?: number;
  baseDelayMs?: number;
}

/** Runs fn with a timeout and exponential backoff. fn receives an AbortSignal. */
export async function withRetry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  { retries = 2, timeoutMs = 15_000, baseDelayMs = 400 }: RetryOptions = {},
): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fn(controller.signal);
    } catch (error) {
      if (attempt >= retries) throw error;
      await sleep(baseDelayMs * 2 ** attempt + Math.random() * 100);
    } finally {
      clearTimeout(timer);
    }
  }
}

/** Small in-memory cache with TTL and a size cap. */
export class TtlCache<V> {
  private readonly store = new Map<string, { value: V; expiresAt: number }>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = 200, ttlMs = 10 * 60_000) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(key: string): V | undefined {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    if (hit.expiresAt < Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return hit.value;
  }

  set(key: string, value: V): void {
    if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) this.store.delete(oldest);
    }
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }
}

/** Stable hash of a profile + task name, used as the AI cache key. */
export function cacheKey(task: string, payload: unknown): string {
  return createHash('sha256').update(`${task}:${JSON.stringify(payload)}`).digest('hex');
}

/** Runs an AI call with cache, timeout/retry, Zod output validation, and safe fallback. */
export async function executeResilientAi<T>(
  cache: TtlCache<T>,
  key: string,
  schema: z.ZodType<T>,
  liveCall: (signal: AbortSignal) => Promise<unknown>,
  fallbackData: T,
): Promise<{ source: 'gemini' | 'fallback'; data: T }> {
  const cached = cache.get(key);
  if (cached) return { source: 'gemini', data: cached };

  if (!process.env.GEMINI_API_KEY) {
    return { source: 'fallback', data: fallbackData };
  }

  try {
    const raw = await withRetry(liveCall);
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return { source: 'fallback', data: fallbackData };
    }
    cache.set(key, parsed.data);
    return { source: 'gemini', data: parsed.data };
  } catch {
    return { source: 'fallback', data: fallbackData };
  }
}
