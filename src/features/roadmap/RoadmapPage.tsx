import { Check } from 'lucide-react';
import { ChangeNotice } from '../../components/ChangeNotice';
import { useCareer } from '../engine/CareerContext';

export default function RoadmapPage() {
  const { state, evaluation, markMilestoneComplete } = useCareer();
  const completedCount = state.profile.milestones.filter((m) => m.done).length;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-600">
            Module 02 · Actionable Roadmap · {state.profile.goal}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Career Execution Roadmap
          </h1>
          <p className="max-w-2xl text-base text-slate-700">
            Completing a milestone propagates directly through the Career Intelligence Engine, raising your skill level, recalculating readiness, and refreshing your next best action.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-right shrink-0">
          <p className="text-xs font-medium text-slate-600">Current Readiness</p>
          <p className="text-2xl font-bold font-mono-tabular text-slate-900">
            {evaluation.readiness}%
          </p>
        </div>
      </header>

      <ChangeNotice changes={state.lastChanges} />

      <section aria-labelledby="roadmap-list-heading" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 id="roadmap-list-heading" className="text-lg font-bold text-slate-900">
            Milestones ({completedCount}/{state.profile.milestones.length} completed)
          </h2>
          <p className="text-sm text-slate-600">
            Next priority: <span className="font-semibold text-slate-900">{evaluation.nextAction.title}</span>
          </p>
        </div>

        <ul className="space-y-3">
          {state.profile.milestones.map((milestone) => {
            const isPriority = evaluation.nextAction.milestoneId === milestone.id;
            return (
              <li
                key={milestone.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-800">{milestone.skill}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">+{milestone.gain} pts</span>
                    {isPriority && !milestone.done && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">Recommended next</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{milestone.title}</h3>
                </div>

                {milestone.done ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Completed
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => markMilestoneComplete(milestone.id)}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
                  >
                    Mark Complete
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
