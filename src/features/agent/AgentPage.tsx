import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCareer } from '../engine/CareerContext';

interface AgentReply {
  source: 'gemini' | 'fallback';
  summary: string;
  recommendations: string[];
  focusSkill: string;
}

const QUICK_QUESTIONS = [
  'What single step raises my readiness fastest this week?',
  'How should I position my completed projects for internships?',
  'Which skill gap is blocking my target role right now?',
];

export default function AgentPage() {
  const { state, evaluation } = useCareer();
  const [question, setQuestion] = useState(QUICK_QUESTIONS[0]);
  const [questionError, setQuestionError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<AgentReply | null>(null);

  const askAgent = async (promptText: string) => {
    setQuestionError('');
    setSubmitError('');
    const clean = promptText.trim();
    if (clean.length < 2) {
      setQuestionError('Please enter a short question (at least 2 characters).');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: state.profile.goal,
          education: state.education,
          academicYear: state.academicYear,
          readiness: evaluation.readiness,
          topGaps: evaluation.gaps.slice(0, 5),
          nextActionTitle: evaluation.nextAction.title,
          completedProjects: state.projects.filter((p) => p.completed).map((p) => p.title),
          question: clean,
        }),
      });
      const data = (await res.json()) as AgentReply & { error?: string };
      if (!res.ok) {
        setSubmitError(data.error ?? 'Could not retrieve career guidance.');
        return;
      }
      setReply(data);
    } catch {
      setSubmitError('Network error while contacting Career Agent.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askAgent(question);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-sm font-medium text-slate-600">Module 08 · AI Career Agent</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Connected Career Agent
        </h1>
        <p className="max-w-2xl text-base text-slate-700">
          Reads your live readiness score, top skill gaps, next milestone, and shipped projects to give grounded next-step guidance.
        </p>
      </header>

      <section aria-label="Shared profile snapshot" className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Target Goal</p>
          <p className="mt-1 font-semibold text-slate-900">{state.profile.goal}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Current Readiness</p>
          <p className="mt-1 font-mono-tabular font-bold text-slate-900">{evaluation.readiness}%</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Next Best Action</p>
          <p className="mt-1 font-semibold text-slate-900">{evaluation.nextAction.title}</p>
        </div>
      </section>

      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setQuestion(preset);
                void askAgent(preset);
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              {preset}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="agent-question" className="block text-sm font-semibold text-slate-900">
            Ask Career Agent
          </label>
          <textarea
            id="agent-question"
            name="question"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            aria-invalid={Boolean(questionError)}
            aria-describedby={questionError ? 'agent-question-error' : 'agent-question-help'}
            required
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
          />
          <p id="agent-question-help" className="mt-1 text-xs text-slate-600">
            Your question is paired with your current CareerOS skill gaps and project history.
          </p>
          {questionError && (
            <p id="agent-question-error" role="alert" className="mt-1 text-xs font-medium text-red-700">
              {questionError}
            </p>
          )}
        </div>

        {submitError && (
          <p role="alert" className="text-sm font-medium text-red-700">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
        >
          {loading ? 'Thinking…' : 'Get Grounded Guidance'}
        </button>
      </form>

      {reply && (
        <section
          aria-labelledby="agent-reply-heading"
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <h2 id="agent-reply-heading" className="text-lg font-bold text-slate-900">
              Guidance for {state.profile.goal}
            </h2>
            <p className="text-xs font-semibold text-slate-700">
              {reply.source === 'gemini' ? 'AI-generated via Gemini' : 'Deterministic fallback'} · Focus:{' '}
              {reply.focusSkill}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-slate-800">{reply.summary}</p>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Action Plan</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-800">
              {reply.recommendations.map((rec) => (
                <li key={rec}>{rec}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <Link to="/roadmap" className="text-sm font-semibold text-blue-700 hover:underline">
              Execute top milestone in Roadmap
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
