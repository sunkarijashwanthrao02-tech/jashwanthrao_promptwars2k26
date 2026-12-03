import { useMemo, useState } from 'react';
import { ChangeNotice } from '../../components/ChangeNotice';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { computeJobMatch } from '../engine/careerEngine';
import { useCareer } from '../engine/CareerContext';
import { JOB_LISTINGS } from '../engine/demoData';

export default function JobsPage() {
  const { state, toggleAppliedJob } = useCareer();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 250);

  const rankedJobs = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return JOB_LISTINGS.map((job) => ({
      job,
      match: computeJobMatch(state.profile.skills, job.requiredSkills),
    }))
      .filter(({ job }) => {
        if (!q) return true;
        return (
          job.role.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.requiredSkills.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.match.score - a.match.score);
  }, [debouncedQuery, state.profile.skills]);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-sm font-medium text-slate-600">
          Module 07 · Internships & Jobs · Demo listings
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Role Readiness & Skill Match
        </h1>
        <p className="max-w-2xl text-base text-slate-700">
          Every role compares your live CareerOS skill matrix against target requirements. Listings below are demo entries for readiness benchmarking.
        </p>
      </header>

      <ChangeNotice changes={state.lastChanges} />

      <div className="w-full sm:max-w-xs">
        <label htmlFor="jobs-search" className="block text-sm font-semibold text-slate-900">
          Search roles or required skills
        </label>
        <input
          id="jobs-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. AI Engineering, Python"
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
        />
      </div>

      {rankedJobs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-slate-900">No job listings match your search</p>
          <p className="mt-1 text-sm text-slate-600">Clear the search box to view all demo roles.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {rankedJobs.map(({ job, match }) => {
            const applied = state.appliedJobs.includes(job.id);
            return (
              <li
                key={job.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">{job.company}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.cadence}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{job.stipendOrSalary}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{job.role}</h2>
                  <p className="text-sm text-slate-700">
                    Skill Match:{' '}
                    <span className="font-mono-tabular font-bold text-blue-700">{match.score}%</span>
                    {' · '}
                    Matched: {match.matched.length > 0 ? match.matched.join(', ') : 'None yet'}
                    {match.missing.length > 0 && ` · Needs growth: ${match.missing.join(', ')}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleAppliedJob(job.id)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    applied
                      ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {applied ? 'Application Tracked' : 'Track Application'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
