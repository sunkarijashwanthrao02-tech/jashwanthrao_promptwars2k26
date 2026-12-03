import { Router } from 'express';
import { z } from 'zod';
import { aiRateLimiter, validateBody } from '../middleware/security.ts';
import { generateCareerPaths, type DiscoverResponse } from '../services/geminiCareer.ts';
import { cacheKey, TtlCache, withRetry } from '../services/resilience.ts';

export const discoverSchema = z.object({
  education: z.string().trim().min(2).max(100),
  academicYear: z.enum(['1', '2', '3', '4']),
  interests: z.array(z.string().trim().min(1).max(50)).min(1).max(10),
  skills: z.array(z.string().trim().min(1).max(50)).max(20),
  ambition: z.string().trim().max(300).optional(),
});

const discoverCache = new TtlCache<DiscoverResponse>(200, 10 * 60_000);

export const discoverRouter = Router();

discoverRouter.post('/', aiRateLimiter, validateBody(discoverSchema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof discoverSchema>;
    const key = cacheKey('discover', body);
    const cached = discoverCache.get(key);
    if (cached) {
      res.json(cached);
      return;
    }

    const result = await withRetry((signal) => generateCareerPaths(body, signal));
    discoverCache.set(key, result);
    res.json(result);
  } catch (error) {
    next(error);
  }
});
