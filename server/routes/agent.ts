import { Router } from 'express';
import { z } from 'zod';
import { aiRateLimiter, validateBody } from '../middleware/security.ts';
import { generateAgentGuidance, type AgentResponse } from '../services/geminiCareer.ts';
import { cacheKey, TtlCache, withRetry } from '../services/resilience.ts';

export const agentSchema = z.object({
  goal: z.string().trim().min(2).max(100),
  education: z.string().trim().min(2).max(100),
  academicYear: z.enum(['1', '2', '3', '4']),
  readiness: z.number().min(0).max(100),
  topGaps: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        level: z.number().min(0).max(100),
        target: z.number().min(1).max(100),
      }),
    )
    .max(10),
  nextActionTitle: z.string().trim().min(1).max(140),
  completedProjects: z.array(z.string().trim().min(1).max(100)).max(20),
  question: z.string().trim().min(2).max(400),
});

const agentCache = new TtlCache<AgentResponse>(200, 10 * 60_000);

export const agentRouter = Router();

agentRouter.post('/', aiRateLimiter, validateBody(agentSchema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof agentSchema>;
    const key = cacheKey('agent', body);
    const cached = agentCache.get(key);
    if (cached) {
      res.json(cached);
      return;
    }

    const result = await withRetry((signal) => generateAgentGuidance(body, signal));
    agentCache.set(key, result);
    res.json(result);
  } catch (error) {
    next(error);
  }
});
