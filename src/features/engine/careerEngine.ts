export interface Skill {
  name: string;
  level: number; // 0-100
  target: number; // 0-100 needed for the goal
}

export interface Milestone {
  id: string;
  title: string;
  skill: string;
  gain: number; // skill points awarded on completion
  done: boolean;
}

export interface Project {
  id: string;
  title: string;
  skill: string;
  gain: number;
  completed: boolean;
  resumeBullet: string;
}

export interface StudentProfile {
  name?: string;
  goal: string;
  interests?: string[];
  skills: Skill[];
  milestones: Milestone[];
  projects?: Project[];
}

export interface NextAction {
  milestoneId: string | null;
  title: string;
  reason: string;
}

export interface EngineResult {
  profile: StudentProfile;
  readiness: number;
  gaps: Skill[];
  nextAction: NextAction;
  resumeBullets?: string[];
  changes: string[]; // human-readable "What changed" list for the UI
}

export interface CareerProject {
  id: string;
  title: string;
  skill: string;
  gain: number;
  summary: string;
  impactMetric: string;
  completed: boolean;
}

export interface JobMatchResult {
  score: number;
  matched: string[];
  missing: string[];
}

const clamp = (value: number): number => Math.min(100, Math.max(0, value));

/** Skills below their target, largest gap first. */
export function computeGaps(skills: readonly Skill[]): Skill[] {
  return skills
    .filter((s) => s.level < s.target)
    .sort((a, b) => b.target - b.level - (a.target - a.level));
}

/** Average progress toward each skill target, 0-100. */
export function computeReadiness(skills: readonly Skill[]): number {
  if (skills.length === 0) return 0;
  const total = skills.reduce((sum, s) => sum + Math.min(s.level / Math.max(s.target, 1), 1), 0);
  return Math.round((total / skills.length) * 100);
}

/** Picks the open milestone that closes the largest remaining skill gap. */
export function computeNextAction(profile: StudentProfile): NextAction {
  const gaps = computeGaps(profile.skills);
  for (const gap of gaps) {
    const milestone = profile.milestones.find((m) => !m.done && m.skill === gap.name);
    if (milestone) {
      return {
        milestoneId: milestone.id,
        title: milestone.title,
        reason: `${gap.name} is your largest gap (${gap.level}/${gap.target}) for the goal "${profile.goal}".`,
      };
    }
  }
  const anyOpen = profile.milestones.find((m) => !m.done);
  if (anyOpen) {
    return {
      milestoneId: anyOpen.id,
      title: anyOpen.title,
      reason: `Completing "${anyOpen.title}" strengthens ${anyOpen.skill} for "${profile.goal}".`,
    };
  }
  return {
    milestoneId: null,
    title: 'Explore new opportunities',
    reason: 'All current milestones are complete.',
  };
}

/** Evaluates a profile without changing it. */
export function evaluate(profile: StudentProfile): Omit<EngineResult, 'changes'> {
  return {
    profile,
    readiness: computeReadiness(profile.skills),
    gaps: computeGaps(profile.skills),
    nextAction: computeNextAction(profile),
    resumeBullets: (profile.projects ?? [])
      .filter((p) => p.completed)
      .map((p) => p.resumeBullet),
  };
}

/**
 * Completes a milestone and propagates the change through skills, gaps,
 * readiness and the next best action.
 * @throws Error if the milestone does not exist.
 */
export function completeMilestone(profile: StudentProfile, milestoneId: string): EngineResult {
  const milestone = profile.milestones.find((m) => m.id === milestoneId);
  if (!milestone) throw new Error(`Unknown milestone: ${milestoneId}`);
  if (milestone.done) return { ...evaluate(profile), changes: [] };

  const before = evaluate(profile);
  const updated: StudentProfile = {
    ...profile,
    milestones: profile.milestones.map((m) => (m.id === milestoneId ? { ...m, done: true } : m)),
    skills: profile.skills.map((s) =>
      s.name === milestone.skill ? { ...s, level: clamp(s.level + milestone.gain) } : s,
    ),
  };
  const after = evaluate(updated);

  const changes = [
    `Milestone completed: ${milestone.title}`,
    `${milestone.skill} skill +${milestone.gain}`,
    `Readiness ${before.readiness}% → ${after.readiness}%`,
    `Skill gaps ${before.gaps.length} → ${after.gaps.length}`,
    `Next best action: ${after.nextAction.title}`,
  ];
  return { ...after, changes };
}

/** Completes a showcase project, boosts skill level, and adds a verified resume bullet. */
export function completeProject(profile: StudentProfile, projectId: string): EngineResult {
  const projects = profile.projects ?? [];
  const project = projects.find((p) => p.id === projectId);
  if (!project) throw new Error(`Unknown project: ${projectId}`);
  if (project.completed) return { ...evaluate(profile), changes: [] };

  const before = evaluate(profile);
  const updated: StudentProfile = {
    ...profile,
    projects: projects.map((p) => (p.id === projectId ? { ...p, completed: true } : p)),
    skills: profile.skills.map((s) =>
      s.name === project.skill ? { ...s, level: clamp(s.level + project.gain) } : s,
    ),
  };
  const after = evaluate(updated);

  return {
    ...after,
    changes: [
      `Project built: ${project.title}`,
      `${project.skill} skill +${project.gain}`,
      `Readiness ${before.readiness}% → ${after.readiness}%`,
      `Resume bullet added: "${project.resumeBullet}"`,
    ],
  };
}

/** Applies a completed project's skill gain to the shared student profile. */
export function completeProjectGain(
  profile: StudentProfile,
  project: CareerProject,
): EngineResult {
  if (project.completed) {
    return { ...evaluate(profile), changes: [] };
  }
  const before = evaluate(profile);
  const hasSkill = profile.skills.some((s) => s.name === project.skill);
  const nextSkills = hasSkill
    ? profile.skills.map((s) =>
        s.name === project.skill ? { ...s, level: clamp(s.level + project.gain) } : s,
      )
    : [...profile.skills, { name: project.skill, level: clamp(40 + project.gain), target: 80 }];

  const updated: StudentProfile = {
    ...profile,
    skills: nextSkills,
  };
  const after = evaluate(updated);

  return {
    ...after,
    changes: [
      `Project shipped: ${project.title}`,
      `${project.skill} skill +${project.gain}`,
      `Readiness ${before.readiness}% → ${after.readiness}%`,
      `Resume bullets updated for ${profile.goal}`,
    ],
  };
}

/** Compares student's current skill levels against a role's required skills. */
export function computeJobMatch(
  skills: readonly Skill[],
  requiredSkills: readonly string[],
): JobMatchResult {
  if (requiredSkills.length === 0) {
    return { score: 0, matched: [], missing: [] };
  }
  const matched: string[] = [];
  const missing: string[] = [];
  let sumRatio = 0;

  for (const req of requiredSkills) {
    const found = skills.find((s) => s.name.toLowerCase() === req.toLowerCase());
    if (found && found.level >= 50) {
      matched.push(req);
      sumRatio += Math.min(found.level / Math.max(found.target, 1), 1);
    } else if (found) {
      missing.push(req);
      sumRatio += Math.min(found.level / Math.max(found.target, 1), 0.7);
    } else {
      missing.push(req);
    }
  }

  return {
    score: Math.round((sumRatio / requiredSkills.length) * 100),
    matched,
    missing,
  };
}

/** Builds structured resume bullets grounded in completed projects and top skills. */
export function buildResumeBullets(
  goal: string,
  projects: readonly CareerProject[],
  skills: readonly Skill[],
): string[] {
  const completed = projects.filter((p) => p.completed);
  const bullets = completed.map(
    (p) => `Built ${p.title} using ${p.skill}, delivering ${p.impactMetric}.`,
  );

  const strongest = [...skills].sort((a, b) => b.level - a.level).slice(0, 2);
  if (strongest.length > 0) {
    bullets.push(
      `Demonstrated applied proficiency in ${strongest.map((s) => `${s.name} (${s.level}%)`).join(' and ')} aligned with ${goal} readiness.`,
    );
  }
  return bullets;
}
