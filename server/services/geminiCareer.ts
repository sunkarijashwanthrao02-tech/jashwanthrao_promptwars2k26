import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';

export interface DiscoverRequestInput {
  education: string;
  academicYear: '1' | '2' | '3' | '4';
  interests: string[];
  skills: string[];
  ambition?: string;
}

export const careerPathSchema = z.object({
  id: z.string().min(1).max(60),
  title: z.string().min(2).max(100),
  matchScore: z.number().int().min(0).max(100),
  rationale: z.string().min(5).max(400),
  coreSkills: z.array(z.string().min(1).max(60)).min(2).max(6),
  firstMilestone: z.string().min(4).max(160),
});

export const discoverResponseSchema = z.object({
  source: z.enum(['gemini', 'fallback']),
  paths: z.array(careerPathSchema).min(1).max(4),
});

export type CareerPathSuggestion = z.infer<typeof careerPathSchema>;
export type DiscoverResponse = z.infer<typeof discoverResponseSchema>;

export interface AgentRequestInput {
  goal: string;
  education: string;
  academicYear: string;
  readiness: number;
  topGaps: Array<{ name: string; level: number; target: number }>;
  nextActionTitle: string;
  completedProjects: string[];
  question: string;
}

export const agentResponseSchema = z.object({
  source: z.enum(['gemini', 'fallback']),
  summary: z.string().min(10).max(600),
  recommendations: z.array(z.string().min(4).max(220)).min(1).max(5),
  focusSkill: z.string().min(1).max(60),
});

export type AgentResponse = z.infer<typeof agentResponseSchema>;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function buildDeterministicPaths(input: DiscoverRequestInput): DiscoverResponse {
  const interestText = input.interests.join(' ').toLowerCase();
  const hasSkill = (s: string) =>
    input.skills.some((item) => item.toLowerCase().includes(s.toLowerCase()));

  const candidates: CareerPathSuggestion[] = [
    {
      id: 'ai-engineer',
      title: 'AI Engineer',
      matchScore: interestText.includes('ai') || interestText.includes('ml') || hasSkill('python') ? 91 : 78,
      rationale: `Matches ${input.education} (Year ${input.academicYear}) with focus on ${input.interests.slice(0, 2).join(' and ')}.`,
      coreSkills: ['Python', 'Linear Algebra', 'Model Evaluation', 'API Engineering'],
      firstMilestone: 'Build and evaluate a structured-output API prototype',
    },
    {
      id: 'fullstack-product-engineer',
      title: 'Full-Stack Product Engineer',
      matchScore: interestText.includes('web') || hasSkill('typescript') || hasSkill('react') ? 89 : 76,
      rationale: `Combines user-facing engineering with measurable product delivery from ${input.education}.`,
      coreSkills: ['TypeScript', 'React', 'REST APIs', 'Automated Testing'],
      firstMilestone: 'Ship an end-to-end tested web app with accessible UI',
    },
    {
      id: 'data-systems-analyst',
      title: 'Data & Analytics Engineer',
      matchScore: interestText.includes('data') || hasSkill('sql') ? 87 : 74,
      rationale: `Turns raw metrics into actionable decision pipelines aligned with Year ${input.academicYear} coursework.`,
      coreSkills: ['SQL', 'Python', 'Data Modeling', 'Experimentation'],
      firstMilestone: 'Design a reproducible analytics pipeline and dashboard',
    },
  ];

  const sorted = [...candidates].sort((a, b) => b.matchScore - a.matchScore);
  return {
    source: 'fallback',
    paths: sorted,
  };
}

export function buildDeterministicAgentResponse(input: AgentRequestInput): AgentResponse {
  const primaryGap = input.topGaps[0];
  const focusSkill = primaryGap ? primaryGap.name : 'System Design';
  const gapLine = primaryGap
    ? `${primaryGap.name} is currently at ${primaryGap.level}/${primaryGap.target}, making it your highest-leverage gap for ${input.goal}.`
    : `Your core skills meet current targets for ${input.goal}.`;

  return {
    source: 'fallback',
    summary: `At ${input.readiness}% readiness for ${input.goal} (${input.education}, Year ${input.academicYear}), ${gapLine} Prioritizing "${input.nextActionTitle}" will raise your readiness score and unlock stronger role matches.`,
    recommendations: [
      `Complete milestone: ${input.nextActionTitle}`,
      primaryGap
        ? `Dedicate 4 focused hours this week to ${primaryGap.name} practice and apply it in a showcase project.`
        : 'Publish a documented case study to strengthen your Professional Identity.',
      input.completedProjects.length > 0
        ? `Feature ${input.completedProjects[0]} in your resume bullets with quantified outcomes.`
        : 'Ship your first portfolio project in Build & Showcase to generate verified resume bullets.',
    ],
    focusSkill,
  };
}

export async function generateCareerPaths(
  input: DiscoverRequestInput,
  signal?: AbortSignal,
): Promise<DiscoverResponse> {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDeterministicPaths(input);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: JSON.stringify({
        task: 'Recommend 3 realistic career paths for a student profile.',
        profile: input,
      }),
      config: {
        abortSignal: signal,
        systemInstruction:
          'You are CareerOS, a practical academic and career advisor. Return 3 concrete career paths tailored to the student profile. Keep rationale concise, realistic, and plain text.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            paths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  matchScore: { type: Type.INTEGER },
                  rationale: { type: Type.STRING },
                  coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  firstMilestone: { type: Type.STRING },
                },
                required: ['id', 'title', 'matchScore', 'rationale', 'coreSkills', 'firstMilestone'],
              },
            },
          },
          required: ['paths'],
        },
      },
    });

    const parsedJson = JSON.parse((response.text ?? '{}').trim()) as unknown;
    const validated = discoverResponseSchema.safeParse({
      source: 'gemini',
      ...(typeof parsedJson === 'object' && parsedJson !== null ? parsedJson : {}),
    });

    if (!validated.success) {
      return buildDeterministicPaths(input);
    }
    return validated.data;
  } catch {
    return buildDeterministicPaths(input);
  }
}

export async function generateAgentGuidance(
  input: AgentRequestInput,
  signal?: AbortSignal,
): Promise<AgentResponse> {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDeterministicAgentResponse(input);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: JSON.stringify({
        task: 'Provide connected next-step career guidance grounded in the student profile.',
        profile: input,
      }),
      config: {
        abortSignal: signal,
        systemInstruction:
          'You are the CareerOS AI Career Agent. Give concise, actionable guidance grounded in the provided readiness score, skill gaps, next milestone, and completed projects. Return plain text JSON only.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            focusSkill: { type: Type.STRING },
          },
          required: ['summary', 'recommendations', 'focusSkill'],
        },
      },
    });

    const parsedJson = JSON.parse((response.text ?? '{}').trim()) as unknown;
    const validated = agentResponseSchema.safeParse({
      source: 'gemini',
      ...(typeof parsedJson === 'object' && parsedJson !== null ? parsedJson : {}),
    });

    if (!validated.success) {
      return buildDeterministicAgentResponse(input);
    }
    return validated.data;
  } catch {
    return buildDeterministicAgentResponse(input);
  }
}
