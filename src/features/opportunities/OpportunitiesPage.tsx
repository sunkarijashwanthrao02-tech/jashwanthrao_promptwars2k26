import { useMemo, useState } from 'react';
import { ChangeNotice } from '../../components/ChangeNotice';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useCareer } from '../engine/CareerContext';
import { OPPORTUNITIES_CATALOG } from '../engine/demoData';

type CategoryFilter = 'All' | 'Hackathon' | 'Fellowship' | 'Competition';

export default function OpportunitiesPage() {
  const { state, evaluation, toggleSavedOpportunity } = useCareer();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const debouncedQuery = useDebouncedValue(query, 250);

  const gapNames = useMemo(
    () => new Set(evaluation.gaps.map((g) => g.name.toLowerCase())),
    [evaluation.gaps],
  );

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return OPPORTUNITIES_CATALOG.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [category, debouncedQuery]);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-sm font-medium text-slate-600">
          Module 05 · Opportunities · Demo listings
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Hackathons, Fellowships & Competitions
        </h1>
        <p className="max-w-2xl text-base text-slate-700">
          Curated sample events aligned with <span className="font-semibold text-slate-900">{state.profile.goal}</span> and your active skill gaps. Entries below are labeled demo data.
        </p>
      </header>

      <ChangeNotice changes={state.lastChanges} />

      <section aria-label="Filter opportunities" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <label htmlFor="opp-search" className="block text-sm font-semibold text-slate-900">
            Search opportunities
          </label>
          <input
            id="opp-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or skill"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
          />
        </div>

        <div role="group" aria-label="Opportunity category" className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200 p-1">
          {(['All', 'Hackathon', 'Fellowship', 'Competition'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-slate-900">No opportunities match your filter</p>
          <p className="mt-1 text-sm text-slate-600">Try clearing the search term or selecting All.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((item) => {
            const saved = state.savedOpportunities.includes(item.id);
            const matchingGapSkills = item.skills.filter((s) => gapNames.has(s.toLowerCase()));
            return (
              <li
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>Deadline: {item.deadline}</span>
                    <span aria-hidden="true">·</span>
                    <span>Demo data</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                  <p className="text-sm text-slate-700">{item.summary}</p>
                  <p className="text-xs text-slate-600">
                    Skills: {item.skills.join(' · ')}
                    {matchingGapSkills.length > 0 && ` (Builds your gap in ${matchingGapSkills.join(', ')})`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSavedOpportunity(item.id)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    saved
                      ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {saved ? 'Saved' : 'Save Opportunity'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
