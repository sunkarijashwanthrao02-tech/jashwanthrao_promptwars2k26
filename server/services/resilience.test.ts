import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { cacheKey, executeResilientAi, TtlCache, withRetry } from './resilience';

describe('resilience utilities', () => {
  it('retries transient failures and eventually succeeds', async () => {
    let attempts = 0;
    const result = await withRetry(
      async () => {
        attempts += 1;
        if (attempts < 2) throw new Error('temporary error');
        return 'ok';
      },
      { retries: 2, timeoutMs: 1000, baseDelayMs: 5 },
    );
    expect(result).toBe('ok');
    expect(attempts).toBe(2);
  });

  it('throws after exhausting retries', async () => {
    await expect(
      withRetry(
        async () => {
          throw new Error('always fails');
        },
        { retries: 1, timeoutMs: 1000, baseDelayMs: 5 },
      ),
    ).rejects.toThrow('always fails');
  });

  it('stores, expires, and evicts entries in TtlCache', () => {
    vi.useFakeTimers();
    const cache = new TtlCache<string>(2, 100);
    cache.set('k1', 'v1');
    cache.set('k2', 'v2');
    cache.set('k3', 'v3');
    expect(cache.get('k1')).toBeUndefined();
    expect(cache.get('k2')).toBe('v2');

    vi.advanceTimersByTime(150);
    expect(cache.get('k2')).toBeUndefined();
    vi.useRealTimers();
  });

  it('produces deterministic sha256 cache keys', () => {
    const a = cacheKey('discover', { education: 'B.Tech', year: '2' });
    const b = cacheKey('discover', { education: 'B.Tech', year: '2' });
    const c = cacheKey('agent', { education: 'B.Tech', year: '2' });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  it('executes resilient AI with caching, Zod validation, and safe fallback', async () => {
    const schema = z.object({ answer: z.string() });
    const cache = new TtlCache<{ answer: string }>();
    const prevKey = process.env.GEMINI_API_KEY;

    delete process.env.GEMINI_API_KEY;
    const noKeyRes = await executeResilientAi(
      cache,
      'k-nokey',
      schema,
      async () => ({ answer: 'live' }),
      { answer: 'fallback' },
    );
    expect(noKeyRes).toEqual({ source: 'fallback', data: { answer: 'fallback' } });

    process.env.GEMINI_API_KEY = 'test-key';
    const invalidRes = await executeResilientAi(
      cache,
      'k-invalid',
      schema,
      async () => ({ wrong: 123 }),
      { answer: 'fallback' },
    );
    expect(invalidRes).toEqual({ source: 'fallback', data: { answer: 'fallback' } });

    const liveRes = await executeResilientAi(
      cache,
      'k-live',
      schema,
      async () => ({ answer: 'gemini-ok' }),
      { answer: 'fallback' },
    );
    expect(liveRes).toEqual({ source: 'gemini', data: { answer: 'gemini-ok' } });

    const cachedRes = await executeResilientAi(
      cache,
      'k-live',
      schema,
      async () => {
        throw new Error('should not call');
      },
      { answer: 'fallback' },
    );
    expect(cachedRes).toEqual({ source: 'gemini', data: { answer: 'gemini-ok' } });

    if (prevKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = prevKey;
    }
  });
});
