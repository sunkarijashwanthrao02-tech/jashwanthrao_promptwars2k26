import { describe, expect, it } from 'vitest';
import {
  buildResumeBullets,
  completeMilestone,
  completeProject,
  completeProjectGain,
  computeGaps,
  computeJobMatch,
  computeNextAction,
  computeReadiness,
  type CareerProject,
  type StudentProfile,
} from './careerEngine';

const base: StudentProfile = {
  name: 'Aarav',
  goal: 'AI Engineer',
  interests: ['Machine Learning'],
  skills: [
    { name: 'Python', level: 30, target: 80 },
    { name: 'Math', level: 20, target: 70 },
  ],
  milestones: [
    { id: 'm1', title: 'Finish Python basics', skill: 'Python', gain: 20, done: false },
    { id: 'm2', title: 'Linear algebra intro', skill: 'Math', gain: 15, done: false },
  ],
  projects: [
    {
      id: 'p1',
      title: 'CareerOS Engine',
      skill: 'Python',
      gain: 15,
      completed: false,
      resumeBullet: 'Engineered deterministic career readiness engine in TypeScript.',
    },
  ],
};

describe('careerEngine', () => {
  it('orders gaps with the largest first', () => {
    expect(computeGaps(base.skills)[0]?.name).toBe('Python');
  });

  it('returns 0 readiness for no skills', () => {
    expect(computeReadiness([])).toBe(0);
  });

  it('completing a milestone raises skill, readiness and refreshes next action', () => {
    const result = completeMilestone(base, 'm1');
    expect(result.profile.skills.find((s) => s.name === 'Python')?.level).toBe(50);
    expect(result.readiness).toBeGreaterThan(computeReadiness(base.skills));
    expect(result.profile.milestones.find((m) => m.id === 'm1')?.done).toBe(true);
    expect(result.changes.length).toBeGreaterThan(0);
  });

  it('does not mutate the original profile', () => {
    completeMilestone(base, 'm1');
    expect(base.milestones[0]?.done).toBe(false);
  });

  it('is idempotent for an already completed milestone', () => {
    const once = completeMilestone(base, 'm1');
    const twice = completeMilestone(once.profile, 'm1');
    expect(twice.changes).toEqual([]);
  });

  it('throws for an unknown milestone', () => {
    expect(() => completeMilestone(base, 'nope')).toThrow('Unknown milestone');
  });

  it('suggests exploring opportunities when everything is done', () => {
    const done = completeMilestone(completeMilestone(base, 'm1').profile, 'm2');
    expect(done.nextAction.milestoneId).toBeNull();
  });

  it('picks an open milestone even when skill targets are already met', () => {
    const metSkills: StudentProfile = {
      goal: 'AI Engineer',
      skills: [{ name: 'Python', level: 90, target: 80 }],
      milestones: [{ id: 'm9', title: 'Capstone', skill: 'Python', gain: 10, done: false }],
    };
    expect(computeNextAction(metSkills).milestoneId).toBe('m9');
  });

  it('completes a showcase project, boosts skill, and emits resume bullet', () => {
    const res = completeProject(base, 'p1');
    expect(res.resumeBullets).toContain(
      'Engineered deterministic career readiness engine in TypeScript.',
    );
    expect(res.profile.skills.find((s) => s.name === 'Python')?.level).toBe(45);
    expect(completeProject(res.profile, 'p1').changes).toEqual([]);
    expect(() => completeProject(base, 'unknown')).toThrow('Unknown project');
  });

  it('applies completed project skill gains and adds new skills if missing', () => {
    const project: CareerProject = {
      id: 'p1',
      title: 'Eval CLI',
      skill: 'Testing',
      gain: 20,
      summary: 'CLI tool',
      impactMetric: '100% pass rate',
      completed: false,
    };
    const result = completeProjectGain(base, project);
    expect(result.profile.skills.some((s) => s.name === 'Testing')).toBe(true);
    expect(result.changes[0]).toContain('Project shipped');

    const repeat = completeProjectGain(result.profile, { ...project, completed: true });
    expect(repeat.changes).toEqual([]);
  });

  it('computes job match percentages against required skills', () => {
    const match = computeJobMatch(
      [
        { name: 'Python', level: 70, target: 80 },
        { name: 'Math', level: 30, target: 70 },
      ],
      ['Python', 'Math', 'SQL'],
    );
    expect(match.matched).toEqual(['Python']);
    expect(match.missing).toEqual(['Math', 'SQL']);
    expect(match.score).toBeGreaterThan(0);
    expect(computeJobMatch([], [])).toEqual({ score: 0, matched: [], missing: [] });
  });

  it('builds resume bullets from completed projects and top skills', () => {
    const bullets = buildResumeBullets(
      'AI Engineer',
      [
        {
          id: 'p1',
          title: 'Eval Harness',
          skill: 'Python',
          gain: 15,
          summary: 'Eval suite',
          impactMetric: '40% fewer regressions',
          completed: true,
        },
      ],
      base.skills,
    );
    expect(bullets).toHaveLength(2);
    expect(bullets[0]).toContain('Eval Harness');
  });
});
