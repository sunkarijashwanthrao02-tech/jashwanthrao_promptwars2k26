import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChangeNotice } from '../../components/ChangeNotice';
import { useCareer } from '../engine/CareerContext';

interface CareerPathOption {
  id: string;
  title: string;
  matchScore: number;
  rationale: string;
  coreSkills: string[];
  firstMilestone: string;
}

interface DiscoverApiResult {
  source: 'gemini' | 'fallback';
  paths: CareerPathOption[];
}

export default function DiscoverPage() {
  const { state, applyDiscoveredPath } = useCareer();
  const navigate = useNavigate();

  const [education, setEducation] = useState(state.education);
  const [academicYear, setAcademicYear] = useState<'1' | '2' | '3' | '4'>(state.academicYear);
  const [interestsInput, setInterestsInput] = useState(state.interests.join(', '));
  const [skillsInput, setSkillsInput] = useState(
    state.profile.skills.map((s) => s.name).join(', '),
  );
  const [ambition, setAmbition] = useState(state.ambition);
  const [educationError, setEducationError] = useState('');
  const [interestsError, setInterestsError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<DiscoverApiResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEducationError('');
    setInterestsError('');
    setSubmitError('');

    const cleanEducation = education.trim();
    const parsedInterests = interestsInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const parsedSkills = skillsInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    let hasValidationError = false;
    if (cleanEducation.length < 2) {
      setEducationError('Please enter your degree or academic track (at least 2 characters).');
      hasValidationError = true;
    }
    if (parsedInterests.length === 0) {
      setInterestsError('Enter at least one career interest separated by commas.');
      hasValidationError = true;
    }
    if (hasValidationError) return;

    setLoading(true);
    try {
      const res = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          education: cleanEducation,
          academicYear,
          interests: parsedInterests.slice(0, 10),
          skills: parsedSkills.slice(0, 20),
          ambition: ambition.trim(),
        }),
      });

      const data = (await res.json()) as DiscoverApiResult & { error?: string };
      if (!res.ok) {
        setSubmitError(data.error ?? 'Could not evaluate career paths right now.');
        return;
      }
      setResults(data);
    } catch {
      setSubmitError('Network error while contacting CareerOS discovery service.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdoptPath = (path: CareerPathOption) => {
    const parsedInterests = interestsInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    applyDiscoveredPath({
      education: education.trim(),
      academicYear,
      interests: parsedInterests.length > 0 ? parsedInterests : state.interests,
      ambition: ambition.trim(),
      goal: path.title,
      coreSkills: path.coreSkills,
      firstMilestone: path.firstMilestone,
    });
    navigate('/roadmap');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-sm font-medium text-slate-600">Module 01 · Career Discovery</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Discover Your Career Direction
        </h1>
        <p className="max-w-2xl text-base text-slate-700">
          Share your academic background and interests. Choosing a direction writes your target goal and core skills directly into the shared CareerOS profile.
        </p>
      </header>

      <ChangeNotice changes={state.lastChanges} />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="education" className="block text-sm font-semibold text-slate-900">
              Education
            </label>
            <input
              id="education"
              name="education"
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              aria-invalid={Boolean(educationError)}
              aria-describedby={educationError ? 'education-error' : 'education-help'}
              required
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
            />
            <p id="education-help" className="mt-1 text-xs text-slate-600">
              For example: B.Tech Computer Science, B.Sc Data Science.
            </p>
            {educationError && (
              <p id="education-error" role="alert" className="mt-1 text-xs font-medium text-red-700">
                {educationError}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="academicYear" className="block text-sm font-semibold text-slate-900">
              Academic Year
            </label>
            <select
              id="academicYear"
              name="academicYear"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value as '1' | '2' | '3' | '4')}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
            >
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="interests" className="block text-sm font-semibold text-slate-900">
            Interests (comma-separated)
          </label>
          <input
            id="interests"
            name="interests"
            type="text"
            value={interestsInput}
            onChange={(e) => setInterestsInput(e.target.value)}
            aria-invalid={Boolean(interestsError)}
            aria-describedby={interestsError ? 'interests-error' : 'interests-help'}
            required
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
          />
          <p id="interests-help" className="mt-1 text-xs text-slate-600">
            Example: AI Systems, Web Engineering, Distributed Data.
          </p>
          {interestsError && (
            <p id="interests-error" role="alert" className="mt-1 text-xs font-medium text-red-700">
              {interestsError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="skills" className="block text-sm font-semibold text-slate-900">
            Current Skills (comma-separated)
          </label>
          <input
            id="skills"
            name="skills"
            type="text"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ambition" className="block text-sm font-semibold text-slate-900">
            Career Ambition
          </label>
          <textarea
            id="ambition"
            name="ambition"
            rows={2}
            value={ambition}
            onChange={(e) => setAmbition(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
          />
        </div>

        {submitError && (
          <p role="alert" className="text-sm font-medium text-red-700">
            {submitError}
          </p>
        )}

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? 'Analyzing profile…' : 'Generate Career Paths'}
          </button>
        </div>
      </form>

      {results && (
        <section aria-labelledby="discover-results-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="discover-results-heading" className="text-xl font-bold text-slate-900">
              Recommended Paths
            </h2>
            <p className="text-xs font-semibold text-slate-700">
              {results.source === 'gemini' ? 'AI-generated via Gemini' : 'Deterministic fallback'}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {results.paths.map((path) => (
              <article
                key={path.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{path.title}</h3>
                    <span className="font-mono-tabular text-sm font-semibold text-blue-700">
                      {path.matchScore}% match
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">{path.rationale}</p>
                  <p className="text-xs text-slate-600">
                    Core skills: {path.coreSkills.join(' · ')}
                  </p>
                  <p className="text-xs font-medium text-slate-800">
                    First milestone: {path.firstMilestone}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdoptPath(path)}
                  className="mt-5 w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  Set as Target Goal
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
