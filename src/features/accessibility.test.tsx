import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppLayout } from '../components/AppLayout';
import AgentPage from './agent/AgentPage';
import BuildPage from './build/BuildPage';
import DashboardPage from './dashboard/DashboardPage';
import DiscoverPage from './discover/DiscoverPage';
import { CareerProvider } from './engine/CareerContext';
import IdentityPage from './identity/IdentityPage';
import JobsPage from './jobs/JobsPage';
import LearnPage from './learn/LearnPage';
import OpportunitiesPage from './opportunities/OpportunitiesPage';
import RoadmapPage from './roadmap/RoadmapPage';

describe('Accessibility & Connected Module Flows', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('dashboard has no axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each([
    ['DiscoverPage', <DiscoverPage key="discover" />],
    ['RoadmapPage', <RoadmapPage key="roadmap" />],
    ['LearnPage', <LearnPage key="learn" />],
    ['BuildPage', <BuildPage key="build" />],
    ['OpportunitiesPage', <OpportunitiesPage key="opportunities" />],
    ['IdentityPage', <IdentityPage key="identity" />],
    ['JobsPage', <JobsPage key="jobs" />],
    ['AgentPage', <AgentPage key="agent" />],
  ])('%s has no axe violations', async (_name, element) => {
    const { container } = render(
      <MemoryRouter>
        <CareerProvider>{element}</CareerProvider>
      </MemoryRouter>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('AppLayout has no axe violations and supports mobile menu toggle', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter>
        <CareerProvider>
          <AppLayout>
            <DashboardPage />
          </AppLayout>
        </CareerProvider>
      </MemoryRouter>,
    );
    expect(await axe(container)).toHaveNoViolations();

    const toggleBtn = screen.getByRole('button', { name: /open navigation menu/i });
    await user.click(toggleBtn);
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();
  });

  it('propagates milestone completion and project shipping across modules', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CareerProvider>
          <RoadmapPage />
          <BuildPage />
          <IdentityPage />
        </CareerProvider>
      </MemoryRouter>,
    );

    const completeBtn = screen.getAllByRole('button', { name: /mark complete/i })[0];
    await user.click(completeBtn);
    expect(screen.getAllByText(/What changed across your CareerOS profile/i).length).toBeGreaterThan(0);

    const shipBtn = screen.getAllByRole('button', { name: /mark project shipped/i })[0];
    await user.click(shipBtn);
    expect(screen.getAllByText(/Structured Career Triage CLI/i).length).toBeGreaterThan(0);
  });

  it('validates Discover form and renders API recommendations', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/health')) {
        return new Response(
          JSON.stringify({ status: 'ok', aiMode: 'fallback', persistenceMode: 'demo' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          source: 'fallback',
          paths: [
            {
              id: 'ai-engineer',
              title: 'AI Engineer',
              matchScore: 92,
              rationale: 'Aligned with Python and AI interests.',
              coreSkills: ['Python', 'Model Evaluation'],
              firstMilestone: 'Ship an evaluation harness',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    render(
      <MemoryRouter>
        <CareerProvider>
          <DiscoverPage />
        </CareerProvider>
      </MemoryRouter>,
    );

    const eduInput = screen.getByLabelText(/education/i);
    await user.clear(eduInput);
    await user.click(screen.getByRole('button', { name: /generate career paths/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(eduInput, 'B.Tech Computer Science');
    await user.click(screen.getByRole('button', { name: /generate career paths/i }));

    await waitFor(() => {
      expect(screen.getByText(/92% match/i)).toBeInTheDocument();
    });
  });

  it('submits Agent question and renders grounded guidance', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/health')) {
        return new Response(
          JSON.stringify({ status: 'ok', aiMode: 'fallback', persistenceMode: 'demo' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          source: 'fallback',
          summary: 'Prioritize Model Evaluation to raise readiness.',
          recommendations: ['Run benchmark suite', 'Ship evaluation project'],
          focusSkill: 'Model Evaluation',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    render(
      <MemoryRouter>
        <CareerProvider>
          <AgentPage />
        </CareerProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /get grounded guidance/i }));
    await waitFor(() => {
      expect(screen.getByText(/Prioritize Model Evaluation/i)).toBeInTheDocument();
    });

    const quickPrompt = screen.getByRole('button', {
      name: /Which skill gap is blocking my target role right now/i,
    });
    await user.click(quickPrompt);
    await waitFor(() => {
      expect(screen.getByText(/Action Plan/i)).toBeInTheDocument();
    });
  });

  it('supports filtering in Learn, Opportunities, Jobs, and copying in Identity', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CareerProvider>
          <DashboardPage />
          <LearnPage />
          <OpportunitiesPage />
          <IdentityPage />
          <JobsPage />
        </CareerProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getAllByRole('button', { name: /try demo student/i })[0]);
    expect(screen.getAllByText(/Aarav Mehta/i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /closes top gaps/i }));
    await user.click(screen.getAllByRole('button', { name: /mark studied/i })[0]);
    await user.click(screen.getByRole('button', { name: /^Hackathon$/i }));
    await user.click(screen.getByRole('button', { name: /^Saved$/i }));
    await user.click(screen.getByRole('button', { name: /copy resume summary/i }));
    await user.click(screen.getAllByRole('button', { name: /track application/i })[0]);
    expect(screen.getByRole('button', { name: /application tracked/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/search tracks or skills/i), 'zzzznonexistent');
    await user.type(screen.getByLabelText(/search opportunities/i), 'zzzznonexistent');
    await user.type(screen.getByLabelText(/search roles/i), 'zzzznonexistent');

    await waitFor(() => {
      expect(screen.getByText(/No learning tracks match this filter/i)).toBeInTheDocument();
      expect(screen.getByText(/No opportunities match your filter/i)).toBeInTheDocument();
      expect(screen.getByText(/No job listings match your search/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.getAllByText(/New Student/i).length).toBeGreaterThan(0);
  });

  it('allows adopting a discovered career path into the shared profile', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/health')) {
        return new Response(
          JSON.stringify({ status: 'ok', aiMode: 'fallback', persistenceMode: 'demo' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          source: 'gemini',
          paths: [
            {
              id: 'ml-ops',
              title: 'MLOps Engineer',
              matchScore: 88,
              rationale: 'Strong fit for backend and evaluation.',
              coreSkills: ['Python', 'CI/CD'],
              firstMilestone: 'Automate model CI pipeline',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    render(
      <MemoryRouter>
        <CareerProvider>
          <DiscoverPage />
        </CareerProvider>
      </MemoryRouter>,
    );

    await user.selectOptions(screen.getByLabelText(/academic year/i), '3');
    await user.click(screen.getByRole('button', { name: /generate career paths/i }));
    await waitFor(() => {
      expect(screen.getByText(/AI-generated via Gemini/i)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /set as target goal/i }));
  });

  it('renders App root with lazy-loaded dashboard route', async () => {
    const { default: App } = await import('../App');
    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
  });
});
