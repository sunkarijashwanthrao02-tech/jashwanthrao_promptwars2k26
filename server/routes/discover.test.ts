import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../app.ts';

describe('CareerOS API routes', () => {
  it('GET /api/health returns service mode status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(['gemini', 'fallback']).toContain(res.body.aiMode);
    expect(['demo', 'firestore']).toContain(res.body.persistenceMode);
  });

  it('POST /api/discover rejects an invalid body with 400', async () => {
    const res = await request(app).post('/api/discover').send({ education: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid request');
  });

  it('POST /api/discover returns structured career paths and caches repeat queries', async () => {
    const payload = {
      education: 'B.Tech Computer Science',
      academicYear: '2',
      interests: ['AI Systems', 'APIs'],
      skills: ['Python', 'TypeScript'],
      ambition: 'Build reliable software',
    };
    const first = await request(app).post('/api/discover').send(payload);
    expect(first.status).toBe(200);
    expect(['gemini', 'fallback']).toContain(first.body.source);
    expect(Array.isArray(first.body.paths)).toBe(true);
    expect(first.body.paths.length).toBeGreaterThan(0);

    const second = await request(app).post('/api/discover').send(payload);
    expect(second.status).toBe(200);
    expect(second.body).toEqual(first.body);
  });

  it('POST /api/agent rejects invalid input and handles valid profile guidance', async () => {
    const bad = await request(app).post('/api/agent').send({ goal: '' });
    expect(bad.status).toBe(400);

    const good = await request(app).post('/api/agent').send({
      goal: 'AI Engineer',
      education: 'B.Tech CS',
      academicYear: '2',
      readiness: 48,
      topGaps: [{ name: 'Model Evaluation', level: 25, target: 80 }],
      nextActionTitle: 'Complete Model Evaluation benchmark lab',
      completedProjects: ['Campus Course Syllabus Search API'],
      question: 'What should I prioritize this week?',
    });
    expect(good.status).toBe(200);
    expect(good.body.summary).toBeTruthy();
    expect(Array.isArray(good.body.recommendations)).toBe(true);

    const cachedAgent = await request(app).post('/api/agent').send({
      goal: 'AI Engineer',
      education: 'B.Tech CS',
      academicYear: '2',
      readiness: 48,
      topGaps: [{ name: 'Model Evaluation', level: 25, target: 80 }],
      nextActionTitle: 'Complete Model Evaluation benchmark lab',
      completedProjects: ['Campus Course Syllabus Search API'],
      question: 'What should I prioritize this week?',
    });
    expect(cachedAgent.status).toBe(200);
    expect(cachedAgent.body).toEqual(good.body);
  });

  it('rejects disallowed CORS origins without leaking stack traces', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted.example.com');
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Something went wrong. Please try again.');
  });

  it('does not leak stack traces on malformed JSON', async () => {
    const res = await request(app)
      .post('/api/discover')
      .send('not json')
      .set('Content-Type', 'application/json');
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.ts/);
  });

  it('returns 404 JSON for unknown /api routes', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Not found');
  });
});
