import { ArrowRight, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AccessibleChart } from '../../components/AccessibleChart';
import { ChangeNotice } from '../../components/ChangeNotice';
import { useCareer } from '../engine/CareerContext';

export default function DashboardPage() {
  const { state, evaluation, loadDemoStudent, resetToStarter } = useCareer();
  const completedMilestones = state.profile.milestones.filter((m) => m.done).length;
  const completedProjects = state.projects.filter((p) => p.completed).length;

  const chartData = state.profile.skills.map((s) => ({
    label: s.name,
    value: s.level,
    target: s.target,
  }));

  const chartSummary = `Bar chart of ${state.profile.skills.length} skills for ${state.profile.goal}. Overall readiness is ${evaluation.readiness} percent.`;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-600">
            Connected Workspace · {state.studentName} · {state.education} (Year {state.academicYear})
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Career Readiness Command Center
          </h1>
          <p className="max-w-2xl text-base text-slate-700">
            One shared student profile powering your roadmap, learning plan, portfolio projects, and role matches for{' '}
            <span className="font-semibold text-slate-900">{state.profile.goal}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={loadDemoStudent}
            className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
          >
            Try Demo Student
          </button>
          <button
            type="button"
            onClick={resetToStarter}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>
      </section>

      <ChangeNotice changes={state.lastChanges} />

      <section aria-label="Readiness metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">Goal Readiness</p>
          <p
            data-testid="readiness-score"
            className="mt-2 text-3xl font-bold font-mono-tabular text-slate-900"
          >
            {evaluation.readiness}%
          </p>
          <p className="mt-1 text-xs text-slate-600">Target: {state.profile.goal}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">Open Skill Gaps</p>
          <p className="mt-2 text-3xl font-bold font-mono-tabular text-slate-900">
            {evaluation.gaps.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {evaluation.gaps[0]
              ? `Largest gap: ${evaluation.gaps[0].name}`
              : 'All skill targets met'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">Roadmap Progress</p>
          <p className="mt-2 text-3xl font-bold font-mono-tabular text-slate-900">
            {completedMilestones}/{state.profile.milestones.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">Milestones completed</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">Shipped Projects</p>
          <p className="mt-2 text-3xl font-bold font-mono-tabular text-slate-900">
            {completedProjects}/{state.projects.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">Verified in Professional Identity</p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-3">
          <AccessibleChart
            title="Skill Proficiency vs. Target"
            summary={chartSummary}
            rows={chartData}
            valueLabel="Current (%)"
          >
            <div className="h-64 w-full min-w-[260px]">
              <ResponsiveContainer width="100%" height={256}>
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fill: '#334155', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#334155', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Current Level" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" name="Target Level" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </AccessibleChart>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-blue-700">Engine Recommendation</p>
            <h2 className="text-xl font-bold text-slate-900">Next Best Action</h2>
            <p className="text-base font-semibold text-slate-900">{evaluation.nextAction.title}</p>
            <p className="text-sm leading-relaxed text-slate-700">{evaluation.nextAction.reason}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-4">
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Open Roadmap
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/agent"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              Ask Career Agent
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="confusion-clarity-heading" className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 id="confusion-clarity-heading" className="text-lg font-bold text-slate-900">
          Confusion to Clarity: How CareerOS Connects Your Journey
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Before CareerOS</h3>
            <p className="text-sm leading-relaxed text-slate-700">
              Scattered coursework, disconnected tutorial bookmarks, generic resumes, and blind internship applications without knowing which skill gap actually blocks readiness.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">With CareerOS</h3>
            <p className="text-sm leading-relaxed text-slate-700">
              Every completed milestone in Roadmap or project in Build & Showcase automatically raises skill proficiency, updates readiness, refreshes resume bullets, and recalculates job match scores.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="modules-heading" className="space-y-4">
        <h2 id="modules-heading" className="text-lg font-bold text-slate-900">
          All 8 Connected Building Blocks
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/discover', title: 'Discover', desc: 'Where should I start? Generate tailored career paths.' },
            { to: '/roadmap', title: 'Roadmap', desc: 'What is next? Complete milestones that raise skills.' },
            { to: '/learn', title: 'Learn & Upskill', desc: 'What should I learn? Prioritized by live skill gaps.' },
            { to: '/build', title: 'Build & Showcase', desc: 'What can I create? Ship projects that boost readiness.' },
            { to: '/opportunities', title: 'Opportunities', desc: 'Where can I participate? Filter hackathons & fellowships.' },
            { to: '/identity', title: 'Professional Identity', desc: 'How do I present myself? Live project resume bullets.' },
            { to: '/jobs', title: 'Internships & Jobs', desc: 'How do I get selected? Role skill-match breakdown.' },
            { to: '/agent', title: 'AI Career Agent', desc: 'Everything connected with grounded next-step advice.' },
          ].map((mod) => (
            <Link
              key={mod.to}
              to={mod.to}
              className="group rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-700"
            >
              <h3 className="font-semibold text-slate-900 group-hover:text-blue-700">{mod.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{mod.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
