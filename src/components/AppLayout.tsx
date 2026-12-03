import { Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useCareer } from '../features/engine/CareerContext';
import { RouteAnnouncer } from './RouteAnnouncer';
import { SkipLink } from './SkipLink';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/discover', label: 'Discover' },
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/learn', label: 'Learn & Upskill' },
  { to: '/build', label: 'Build & Showcase' },
  { to: '/opportunities', label: 'Opportunities' },
  { to: '/identity', label: 'Professional Identity' },
  { to: '/jobs', label: 'Internships & Jobs' },
  { to: '/agent', label: 'AI Career Agent' },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { state, evaluation, health, loadDemoStudent } = useCareer();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SkipLink />
      <RouteAnnouncer />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
            <NavLink
              to="/"
              className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              CareerOS
            </NavLink>
          </div>

          <div className="hidden items-center gap-4 text-sm text-slate-600 sm:flex">
            <span className="truncate max-w-[200px] font-medium text-slate-800">{state.profile.goal}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {evaluation.readiness}% Ready
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={loadDemoStudent}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              Try Demo Student
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          >
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:block">
          <nav aria-label="Main" className="sticky top-16 p-4">
            <p className="mb-3 px-3 text-xs font-semibold text-slate-600">Career Modules</p>
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-slate-200 pt-4 px-3 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">{state.studentName}</p>
              <p>
                {state.education} · Year {state.academicYear}
              </p>
            </div>
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {health.aiMode === 'fallback' && (
            <div
              role="region"
              aria-label="Service mode notice"
              className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950 sm:px-8"
            >
              <span className="font-semibold">Deterministic fallback mode:</span> AI guidance uses local CareerOS rules when no Gemini API key is configured.
            </div>
          )}

          <main id="main-content" tabIndex={-1} className="p-4 sm:p-8 outline-none">
            {children}
          </main>

          <footer className="border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-600 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>CareerOS — Shared Student Career Intelligence Workspace</p>
              <p>
                Persistence: {health.persistenceMode === 'firestore' ? 'Cloud Firestore' : 'Local Demo Storage'}
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
