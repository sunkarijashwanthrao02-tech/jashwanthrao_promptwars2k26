import { useMemo, useState } from 'react';
import { ChangeNotice } from '../../components/ChangeNotice';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useCareer } from '../engine/CareerContext';
import { LEARNING_CATALOG } from '../engine/demoData';

type FilterMode = 'all' | 'gaps' | 'completed';

export default function LearnPage() {
  const { state, evaluation, toggleLearningLesson } = useCareer();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const debouncedQuery = useDebouncedValue(query, 250);

  const gapSkillNames = useMemo(
    () => new Set(evaluation.gaps.map((g) => g.name.toLowerCase())),
    [evaluation.gaps],
  );

  const filteredLessons = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return LEARNING_CATALOG.filter((lesson) => {
      const isDone = state.completedLessons.includes(lesson.id);
      const closesGap = gapSkillNames.has(lesson.skill.toLowerCase());
      if (filter === 'gaps' && !closesGap) return false;
      if (filter === 'completed' && !isDone) return false;
      if (!q) return true;
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.skill.toLowerCase().includes(q) ||
        lesson.summary.toLowerCase().includes(q)
      );
    });
  }, [debouncedQuery, filter, gapSkillNames, state.completedLessons]);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-sm font-medium text-slate-600">Module 03 · Learn & Upskill</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Focused Learning Tracks
        </h1>
        <p className="max-w-2xl text-base text-slate-700">
          Curated modules ranked against the skill gaps computed by CareerOS for{' '}
          <span className="font-semibold text-slate-900">{state.profile.goal}</span>.
        </p>
      </header>

      <ChangeNotice changes={state.lastChanges} />

      <section aria-label="Filter learning modules" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <label htmlFor="learn-search" className="block text-sm font-semibold text-slate-900">
            Search tracks or skills
          </label>
          <input
            id="learn-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Python, Model Evaluation"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
          />
        </div>

        <div role="group" aria-label="Track filters" className="flex items-center gap-1 rounded-lg bg-slate-200 p-1">
          {(
            [
              { id: 'all', label: 'All Tracks' },
              { id: 'gaps', label: 'Closes Top Gaps' },
              { id: 'completed', label: 'Completed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {filteredLessons.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-slate-900">No learning tracks match this filter</p>
          <p className="mt-1 text-sm text-slate-600">
            Clear your search query or switch back to All Tracks.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {filteredLessons.map((lesson) => {
            const isDone = state.completedLessons.includes(lesson.id);
            const closesGap = gapSkillNames.has(lesson.skill.toLowerCase());
            return (
              <li
                key={lesson.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">{lesson.skill}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{lesson.durationHours} hrs</span>
                    {closesGap && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">Closes active gap</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{lesson.title}</h2>
                  <p className="text-sm text-slate-700">{lesson.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLearningLesson(lesson.id)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isDone
                      ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {isDone ? 'Completed' : 'Mark Studied'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
