import type { CareerProject, StudentProfile } from './careerEngine';

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  skill: string;
  durationHours: number;
  level: 'Foundation' | 'Intermediate' | 'Applied';
  summary: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: 'Hackathon' | 'Fellowship' | 'Research' | 'Competition';
  deadline: string;
  skills: string[];
  summary: string;
  isDemoData: true;
}

export interface JobListing {
  id: string;
  role: string;
  company: string;
  location: string;
  cadence: 'Summer Internship' | 'Co-op' | 'Entry Role';
  requiredSkills: string[];
  stipendOrSalary: string;
  isDemoData: true;
}

export interface CareerOSState {
  studentName: string;
  education: string;
  academicYear: '1' | '2' | '3' | '4';
  interests: string[];
  ambition: string;
  profile: StudentProfile;
  projects: CareerProject[];
  completedLessons: string[];
  savedOpportunities: string[];
  appliedJobs: string[];
  lastChanges: string[];
  isDemoActive: boolean;
}

export const INITIAL_STARTER_STATE: CareerOSState = {
  studentName: 'New Student',
  education: 'B.Tech Computer Science',
  academicYear: '1',
  interests: ['AI Systems', 'Software Engineering'],
  ambition: 'Build real products and secure a strong first internship.',
  profile: {
    goal: 'AI Engineer',
    skills: [
      { name: 'Python', level: 25, target: 80 },
      { name: 'Linear Algebra', level: 20, target: 70 },
      { name: 'API Engineering', level: 20, target: 75 },
      { name: 'Model Evaluation', level: 15, target: 75 },
    ],
    milestones: [
      { id: 'm1', title: 'Complete Python data structures track', skill: 'Python', gain: 20, done: false },
      { id: 'm2', title: 'Matrix operations & vector spaces lab', skill: 'Linear Algebra', gain: 20, done: false },
      { id: 'm3', title: 'Build validated REST endpoint in TypeScript', skill: 'API Engineering', gain: 20, done: false },
      { id: 'm4', title: 'Run precision/recall eval harness', skill: 'Model Evaluation', gain: 20, done: false },
    ],
  },
  projects: [
    {
      id: 'p1',
      title: 'Structured Career Triage CLI',
      skill: 'Python',
      gain: 15,
      summary: 'Parse student transcripts into structured skill matrices with unit tests.',
      impactMetric: '98% schema accuracy across 50 sample transcripts',
      completed: false,
    },
    {
      id: 'p2',
      title: 'Prompt Benchmark & Eval Suite',
      skill: 'Model Evaluation',
      gain: 20,
      summary: 'Automated regression harness measuring latency and JSON validity.',
      impactMetric: '42% fewer malformed outputs in CI checks',
      completed: false,
    },
    {
      id: 'p3',
      title: 'Rate-Limited Inference Gateway',
      skill: 'API Engineering',
      gain: 15,
      summary: 'Express + Zod API proxy with caching, retries, and health telemetry.',
      impactMetric: 'Sub-180ms cached response times under load',
      completed: false,
    },
  ],
  completedLessons: [],
  savedOpportunities: [],
  appliedJobs: [],
  lastChanges: [],
  isDemoActive: false,
};

export const DEMO_STUDENT_STATE: CareerOSState = {
  studentName: 'Aarav Mehta',
  education: 'B.Tech Computer Science',
  academicYear: '2',
  interests: ['AI Engineering', 'Backend Systems', 'Developer Tools'],
  ambition: 'Transition from scattered tutorials to an AI Engineering internship by Year 3.',
  profile: {
    goal: 'AI Engineer',
    skills: [
      { name: 'Python', level: 45, target: 85 },
      { name: 'Linear Algebra', level: 30, target: 75 },
      { name: 'API Engineering', level: 40, target: 80 },
      { name: 'Model Evaluation', level: 25, target: 80 },
    ],
    milestones: [
      { id: 'm1', title: 'Master Python async & typed pipelines', skill: 'Python', gain: 20, done: false },
      { id: 'm2', title: 'Complete Model Evaluation benchmark lab', skill: 'Model Evaluation', gain: 25, done: false },
      { id: 'm3', title: 'Eigenvalues & embeddings geometry drill', skill: 'Linear Algebra', gain: 20, done: false },
      { id: 'm4', title: 'Ship Zod-validated inference endpoint', skill: 'API Engineering', gain: 20, done: false },
    ],
  },
  projects: [
    {
      id: 'p1',
      title: 'Campus Course Syllabus Search API',
      skill: 'API Engineering',
      gain: 15,
      summary: 'Indexed 120 course syllabi with fast keyword and prerequisite lookup.',
      impactMetric: '35% faster course planning for 80 pilot students',
      completed: true,
    },
    {
      id: 'p2',
      title: 'LLM Output Regression Harness',
      skill: 'Model Evaluation',
      gain: 20,
      summary: 'Compare structured JSON outputs against deterministic test assertions.',
      impactMetric: '100% reproducible schema verification across 40 cases',
      completed: false,
    },
    {
      id: 'p3',
      title: 'Vector Similarity Notes Ranker',
      skill: 'Linear Algebra',
      gain: 15,
      summary: 'Cosine similarity ranker over lecture notes using NumPy.',
      impactMetric: 'Top-3 recall of 89% on study query benchmarks',
      completed: false,
    },
  ],
  completedLessons: ['l1'],
  savedOpportunities: ['o1'],
  appliedJobs: [],
  lastChanges: [
    'Loaded demo profile: Aarav Mehta (B.Tech CS, Year 2)',
    'Goal set to AI Engineer with 4 tracked skills and 4 roadmap milestones',
  ],
  isDemoActive: true,
};

export const LEARNING_CATALOG: LearningResource[] = [
  {
    id: 'l1',
    title: 'Typed Python for Production Systems',
    provider: 'CareerOS Open Track',
    skill: 'Python',
    durationHours: 6,
    level: 'Foundation',
    summary: 'Dataclasses, type hints, pytest fixtures, and clean module boundaries.',
  },
  {
    id: 'l2',
    title: 'Evaluating LLM & ML Outputs Rigorously',
    provider: 'Applied AI Lab',
    skill: 'Model Evaluation',
    durationHours: 8,
    level: 'Intermediate',
    summary: 'Golden datasets, schema validation, precision/recall tradeoffs, and latency budgets.',
  },
  {
    id: 'l3',
    title: 'Linear Algebra for Embeddings & Vectors',
    provider: 'Math for Builders',
    skill: 'Linear Algebra',
    durationHours: 10,
    level: 'Foundation',
    summary: 'Dot products, projections, norms, and SVD explained with code.',
  },
  {
    id: 'l4',
    title: 'Resilient Backend APIs with Zod & Rate Limits',
    provider: 'Systems Craft',
    skill: 'API Engineering',
    durationHours: 7,
    level: 'Applied',
    summary: 'Timeouts, retries, caching, input validation, and structured error handling.',
  },
  {
    id: 'l5',
    title: 'TypeScript React Architecture & Accessibility',
    provider: 'Frontend Guild',
    skill: 'TypeScript',
    durationHours: 6,
    level: 'Intermediate',
    summary: 'WCAG 2.1 AA semantics, keyboard navigation, and component testing.',
  },
];

export const OPPORTUNITIES_CATALOG: OpportunityItem[] = [
  {
    id: 'o1',
    title: 'National Applied AI Student Hackathon',
    organizer: 'OpenBuild University Consortium (Demo)',
    category: 'Hackathon',
    deadline: 'May 18, 2026',
    skills: ['Python', 'Model Evaluation', 'API Engineering'],
    summary: '48-hour build sprint focused on verifiable student utility tools.',
    isDemoData: true,
  },
  {
    id: 'o2',
    title: 'Undergraduate Systems & ML Research Fellowship',
    organizer: 'Civic Data Institute (Demo)',
    category: 'Fellowship',
    deadline: 'June 05, 2026',
    skills: ['Linear Algebra', 'Python'],
    summary: '10-week mentored research cohort working on reproducible benchmarks.',
    isDemoData: true,
  },
  {
    id: 'o3',
    title: 'Accessible Web Engineering Challenge',
    organizer: 'Web Standards Collective (Demo)',
    category: 'Competition',
    deadline: 'June 22, 2026',
    skills: ['API Engineering', 'TypeScript'],
    summary: 'Build a WCAG 2.1 AA compliant workflow tool with automated axe tests.',
    isDemoData: true,
  },
];

export const JOB_LISTINGS: JobListing[] = [
  {
    id: 'j1',
    role: 'AI Engineering Intern',
    company: 'Northstar Labs (Demo)',
    location: 'Bengaluru / Hybrid',
    cadence: 'Summer Internship',
    requiredSkills: ['Python', 'Model Evaluation', 'API Engineering'],
    stipendOrSalary: 'INR 45,000 / mo',
    isDemoData: true,
  },
  {
    id: 'j2',
    role: 'Backend & Applied ML Co-op',
    company: 'Gridline Systems (Demo)',
    location: 'Remote',
    cadence: 'Co-op',
    requiredSkills: ['API Engineering', 'Python', 'Linear Algebra'],
    stipendOrSalary: 'INR 40,000 / mo',
    isDemoData: true,
  },
  {
    id: 'j3',
    role: 'Junior Full-Stack Product Engineer',
    company: 'Harborworks Software (Demo)',
    location: 'Hyderabad',
    cadence: 'Entry Role',
    requiredSkills: ['TypeScript', 'API Engineering'],
    stipendOrSalary: 'INR 12 LPA',
    isDemoData: true,
  },
];
