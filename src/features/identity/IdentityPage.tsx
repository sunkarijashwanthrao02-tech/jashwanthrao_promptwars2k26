import { Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildResumeBullets } from '../engine/careerEngine';
import { useCareer } from '../engine/CareerContext';

export default function IdentityPage() {
  const { state, evaluation } = useCareer();
  const [copiedNotice, setCopiedNotice] = useState('');

  const bullets = useMemo(
    () => buildResumeBullets(state.profile.goal, state.projects, state.profile.skills),
    [state.profile.goal, state.projects, state.profile.skills],
  );

  const handleCopyResume = async () => {
    const text = [
      `${state.studentName} — Target: ${state.profile.goal}`,
      `${state.education} (Year ${state.academicYear}) · Readiness: ${evaluation.readiness}%`,
      '',
      'Experience & Project Highlights:',
      ...bullets.map((b) => `- ${b}`),
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedNotice('Copied resume summary to clipboard.');
    } catch {
      setCopiedNotice('Prepared resume summary for manual copy.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-600">Module 06 · Professional Identity</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Live Resume & Portfolio Profile
          </h1>
          <p className="max-w-2xl text-base text-slate-700">
            Resume bullets update automatically whenever you ship a project in Build & Showcase or strengthen skills in Roadmap.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyResume}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copy Resume Summary
        </button>
      </header>

      <div role="status" aria-live="polite" className={copiedNotice ? 'text-sm font-medium text-emerald-700' : 'sr-only'}>
        {copiedNotice}
      </div>

      <section aria-labelledby="resume-preview-heading" className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h2 id="resume-preview-heading" className="text-xl font-bold text-slate-900">
            {state.studentName}
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            {state.education} · Year {state.academicYear} · Target Role: {state.profile.goal} · Readiness{' '}
            <span className="font-mono-tabular font-semibold text-slate-900">{evaluation.readiness}%</span>
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Verified Resume Bullets</h3>
          {bullets.length === 0 ? (
            <p className="text-sm text-slate-600">
              Ship a project in Build & Showcase to generate quantified resume bullets.
            </p>
          ) : (
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-800">
              {bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">Skill Matrix</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {state.profile.skills.map((skill) => (
              <div
                key={skill.name}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm"
              >
                <span className="font-medium text-slate-900">{skill.name}</span>
                <span className="font-mono-tabular text-slate-700">
                  {skill.level}% / {skill.target}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <Link to="/build" className="text-sm font-semibold text-blue-700 hover:underline">
            Ship another project in Build & Showcase
          </Link>
        </div>
      </section>
    </div>
  );
}
