import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  completeMilestone,
  completeProjectGain,
  evaluate,
  type EngineResult,
  type Milestone,
  type Skill,
} from './careerEngine';
import { DEMO_STUDENT_STATE, INITIAL_STARTER_STATE, type CareerOSState } from './demoData';

const STORAGE_KEY = 'careeros_state_v1';

export interface HealthStatus {
  status: string;
  aiMode: 'gemini' | 'fallback';
  persistenceMode: 'demo' | 'firestore';
}

interface CareerContextValue {
  state: CareerOSState;
  evaluation: Omit<EngineResult, 'changes'>;
  health: HealthStatus;
  loadDemoStudent: () => void;
  resetToStarter: () => void;
  markMilestoneComplete: (milestoneId: string) => void;
  markProjectComplete: (projectId: string) => void;
  toggleLearningLesson: (lessonId: string) => void;
  toggleSavedOpportunity: (opportunityId: string) => void;
  toggleAppliedJob: (jobId: string) => void;
  applyDiscoveredPath: (input: {
    education: string;
    academicYear: '1' | '2' | '3' | '4';
    interests: string[];
    ambition: string;
    goal: string;
    coreSkills: string[];
    firstMilestone: string;
  }) => void;
}

const CareerContext = createContext<CareerContextValue | null>(null);

function loadInitialState(): CareerOSState {
  if (typeof window === 'undefined') return INITIAL_STARTER_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STARTER_STATE;
    const parsed = JSON.parse(raw) as CareerOSState;
    if (!parsed?.profile?.skills || !parsed?.profile?.milestones) {
      return INITIAL_STARTER_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_STARTER_STATE;
  }
}

export function CareerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CareerOSState>(loadInitialState);
  const [health, setHealth] = useState<HealthStatus>({
    status: 'ok',
    aiMode: 'fallback',
    persistenceMode: 'demo',
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes.
    }
  }, [state]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthStatus | null) => {
        if (active && data && (data.aiMode === 'gemini' || data.aiMode === 'fallback')) {
          setHealth(data);
        }
      })
      .catch(() => {
        // Keep default fallback status if health probe is unreachable in unit tests.
      });
    return () => {
      active = false;
    };
  }, []);

  const evaluation = useMemo(() => evaluate(state.profile), [state.profile]);

  const loadDemoStudent = useCallback(() => {
    setState(DEMO_STUDENT_STATE);
  }, []);

  const resetToStarter = useCallback(() => {
    setState({
      ...INITIAL_STARTER_STATE,
      lastChanges: ['Profile reset to starter workspace.'],
    });
  }, []);

  const markMilestoneComplete = useCallback((milestoneId: string) => {
    setState((prev) => {
      const result = completeMilestone(prev.profile, milestoneId);
      return {
        ...prev,
        profile: result.profile,
        lastChanges: result.changes.length > 0 ? result.changes : prev.lastChanges,
      };
    });
  }, []);

  const markProjectComplete = useCallback((projectId: string) => {
    setState((prev) => {
      const target = prev.projects.find((p) => p.id === projectId);
      if (!target || target.completed) return prev;
      const result = completeProjectGain(prev.profile, target);
      return {
        ...prev,
        profile: result.profile,
        projects: prev.projects.map((p) => (p.id === projectId ? { ...p, completed: true } : p)),
        lastChanges: result.changes,
      };
    });
  }, []);

  const toggleLearningLesson = useCallback((lessonId: string) => {
    setState((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const nextLessons = exists
        ? prev.completedLessons.filter((id) => id !== lessonId)
        : [...prev.completedLessons, lessonId];
      return {
        ...prev,
        completedLessons: nextLessons,
        lastChanges: exists
          ? ['Removed lesson completion record.']
          : ['Learning progress recorded in your CareerOS profile.'],
      };
    });
  }, []);

  const toggleSavedOpportunity = useCallback((opportunityId: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunities.includes(opportunityId);
      return {
        ...prev,
        savedOpportunities: exists
          ? prev.savedOpportunities.filter((id) => id !== opportunityId)
          : [...prev.savedOpportunities, opportunityId],
        lastChanges: exists
          ? ['Removed opportunity from saved list.']
          : ['Saved opportunity to your active pipeline.'],
      };
    });
  }, []);

  const toggleAppliedJob = useCallback((jobId: string) => {
    setState((prev) => {
      const exists = prev.appliedJobs.includes(jobId);
      return {
        ...prev,
        appliedJobs: exists
          ? prev.appliedJobs.filter((id) => id !== jobId)
          : [...prev.appliedJobs, jobId],
        lastChanges: exists
          ? ['Withdrew application tracker entry.']
          : ['Tracked job application in Internships & Jobs.'],
      };
    });
  }, []);

  const applyDiscoveredPath = useCallback(
    (input: {
      education: string;
      academicYear: '1' | '2' | '3' | '4';
      interests: string[];
      ambition: string;
      goal: string;
      coreSkills: string[];
      firstMilestone: string;
    }) => {
      setState((prev) => {
        const mergedSkills: Skill[] = input.coreSkills.map((skillName) => {
          const existing = prev.profile.skills.find(
            (s) => s.name.toLowerCase() === skillName.toLowerCase(),
          );
          if (existing) return existing;
          return { name: skillName, level: 25, target: 80 };
        });

        const newMilestone: Milestone = {
          id: `m-${Date.now()}`,
          title: input.firstMilestone,
          skill: mergedSkills[0]?.name ?? input.coreSkills[0] ?? 'Python',
          gain: 20,
          done: false,
        };

        const existingMilestones = prev.profile.milestones.filter(
          (m) => m.title.toLowerCase() !== input.firstMilestone.toLowerCase(),
        );

        const nextProfile = {
          goal: input.goal,
          skills: mergedSkills,
          milestones: [newMilestone, ...existingMilestones],
        };
        const nextEval = evaluate(nextProfile);

        return {
          ...prev,
          education: input.education,
          academicYear: input.academicYear,
          interests: input.interests,
          ambition: input.ambition,
          profile: nextProfile,
          lastChanges: [
            `Target goal updated to ${input.goal}`,
            `Aligned ${mergedSkills.length} tracked skills and roadmap milestones`,
            `Current readiness: ${nextEval.readiness}%`,
            `Next best action: ${nextEval.nextAction.title}`,
          ],
        };
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      state,
      evaluation,
      health,
      loadDemoStudent,
      resetToStarter,
      markMilestoneComplete,
      markProjectComplete,
      toggleLearningLesson,
      toggleSavedOpportunity,
      toggleAppliedJob,
      applyDiscoveredPath,
    }),
    [
      state,
      evaluation,
      health,
      loadDemoStudent,
      resetToStarter,
      markMilestoneComplete,
      markProjectComplete,
      toggleLearningLesson,
      toggleSavedOpportunity,
      toggleAppliedJob,
      applyDiscoveredPath,
    ],
  );

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
}

const noop = (): void => {};

const DEFAULT_CONTEXT_VALUE: CareerContextValue = {
  state: INITIAL_STARTER_STATE,
  evaluation: evaluate(INITIAL_STARTER_STATE.profile),
  health: { status: 'ok', aiMode: 'fallback', persistenceMode: 'demo' },
  loadDemoStudent: noop,
  resetToStarter: noop,
  markMilestoneComplete: noop,
  markProjectComplete: noop,
  toggleLearningLesson: noop,
  toggleSavedOpportunity: noop,
  toggleAppliedJob: noop,
  applyDiscoveredPath: noop,
};

export function useCareer(): CareerContextValue {
  const ctx = useContext(CareerContext);
  return ctx ?? DEFAULT_CONTEXT_VALUE;
}
