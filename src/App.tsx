import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { CareerProvider } from './features/engine/CareerContext';

const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage'));
const DiscoverPage = lazy(() => import('./features/discover/DiscoverPage'));
const RoadmapPage = lazy(() => import('./features/roadmap/RoadmapPage'));
const LearnPage = lazy(() => import('./features/learn/LearnPage'));
const BuildPage = lazy(() => import('./features/build/BuildPage'));
const OpportunitiesPage = lazy(() => import('./features/opportunities/OpportunitiesPage'));
const IdentityPage = lazy(() => import('./features/identity/IdentityPage'));
const JobsPage = lazy(() => import('./features/jobs/JobsPage'));
const AgentPage = lazy(() => import('./features/agent/AgentPage'));

export function AppRoutes() {
  return (
    <Suspense
      fallback={
        <p role="status" aria-live="polite" className="p-6 text-sm font-medium text-slate-700">
          Loading page…
        </p>
      }
    >
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/build" element={<BuildPage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/identity" element={<IdentityPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/agent" element={<AgentPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CareerProvider>
        <AppLayout>
          <AppRoutes />
        </AppLayout>
      </CareerProvider>
    </BrowserRouter>
  );
}
