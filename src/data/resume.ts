export type SkillCategory = {
  title: string
  items: string[]
}

export type Experience = {
  role: string
  company: string
  period: string
  detail: string
  points: string[]
}

export type Project = {
  name: string
  type: string
  description: string
  tags: string[]
  accent: 'mint' | 'violet' | 'blue'
  url?: string
}

export type ResumeContent = {
  name: string
  title: string
  availability: string
  summary: string
  location: string
  focusAreas: string
  about: string[]
  experienceYears: string
  focusYear: string
  email: string
  linkedin: string
  github: string
  avatarUrl: string
  skills: SkillCategory[]
  experience: Experience[]
  projects: Project[]
}

export const DEFAULT_RESUME: ResumeContent = {
  name: 'Ganta Purushotham',
  title: 'Full Stack Developer',
  availability: 'Open to select opportunities',
  summary: "I'm a software developer focused on building responsive frontend experiences and reliable backend services. I work with React, TypeScript and Python, and I'm expanding into AI-powered applications.",
  location: 'India',
  focusAreas: 'Frontend + backend',
  about: [
    'My work sits at the intersection of frontend engineering and backend development. I enjoy turning requirements into clear interfaces, connecting them to APIs, and improving the details that make applications dependable.',
    "I'm also building my skills in applied AI — especially practical ways to bring language models, retrieval and tool integrations into everyday software.",
    'I value clean code, thoughtful collaboration and continuous learning.',
  ],
  experienceYears: '4+',
  focusYear: '2027',
  email: 'YOUR_EMAIL@example.com',
  linkedin: 'https://www.linkedin.com/in/YOUR-LINKEDIN/',
  github: 'https://github.com/YOUR-GITHUB',
  avatarUrl: '',
  skills: [
    { title: 'Frontend', items: ['React.js', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Material UI'] },
    { title: 'Backend', items: ['Python', 'FastAPI', 'REST APIs', 'Node.js basics'] },
    { title: 'Data & Cloud', items: ['MongoDB', 'SQL fundamentals', 'AWS', 'Docker fundamentals'] },
    { title: 'AI & Integration', items: ['LLM API integration', 'Prompt engineering', 'RAG fundamentals', 'MCP fundamentals'] },
  ],
  experience: [
    {
      role: 'Full Stack Developer',
      company: 'Harbinger Group',
      period: 'Oct 2022 — Present',
      detail: 'Working across React-based frontend development and Python backend development. Contributing to application features, reusable components and report-generation workflows.',
      points: [
        'Build and maintain React and TypeScript interfaces',
        'Work with Python backend services and API integrations',
        'Contribute to PDF/report layouts and UI refinements',
      ],
    },
  ],
  projects: [
    {
      name: 'AI Workspace',
      type: 'PERSONAL PROJECT · IN PROGRESS',
      description: 'An AI-enabled workspace concept combining a React interface with Python APIs. Planned capabilities include secure authentication, document-based Q&A, and AI tool integrations.',
      tags: ['React', 'TypeScript', 'FastAPI', 'Python', 'LLM APIs'],
      accent: 'mint',
    },
    {
      name: 'Assessment Report Generator',
      type: 'PROFESSIONAL EXPERIENCE',
      description: 'Contributed to a report-generation application using React, TypeScript and PDF-generation workflows. Work includes reusable UI components, report layouts and print/PDF refinements.',
      tags: ['React', 'TypeScript', 'MUI', 'Puppeteer', 'PDF'],
      accent: 'violet',
    },
    {
      name: 'Full Stack API Starter',
      type: 'PRACTICE PROJECT · PLANNED',
      description: 'A structured starter application demonstrating authentication, validated APIs, database access, error handling and deployment practices.',
      tags: ['Python', 'FastAPI', 'PostgreSQL', 'JWT', 'AWS'],
      accent: 'blue',
    },
  ],
}

export function isResumeContent(value: unknown): value is ResumeContent {
  if (!value || typeof value !== 'object') return false
  const content = value as Record<string, unknown>
  const stringFields = [
    'name', 'title', 'availability', 'summary', 'location', 'focusAreas',
    'experienceYears', 'focusYear', 'email', 'linkedin', 'github', 'avatarUrl',
  ]

  if (!stringFields.every((field) => typeof content[field] === 'string')) return false
  if (!Array.isArray(content.about) || !content.about.every((item) => typeof item === 'string')) return false
  if (!Array.isArray(content.skills) || !content.skills.every((skill) =>
    skill && typeof skill.title === 'string' && Array.isArray(skill.items) &&
    skill.items.every((item: unknown) => typeof item === 'string'),
  )) return false
  if (!Array.isArray(content.experience) || !content.experience.every((job) =>
    job && typeof job.role === 'string' && typeof job.company === 'string' &&
    typeof job.period === 'string' && typeof job.detail === 'string' &&
    Array.isArray(job.points) && job.points.every((point: unknown) => typeof point === 'string'),
  )) return false
  if (!Array.isArray(content.projects) || !content.projects.every((project) =>
    project && typeof project.name === 'string' && typeof project.type === 'string' &&
    typeof project.description === 'string' && Array.isArray(project.tags) &&
    project.tags.every((tag: unknown) => typeof tag === 'string') &&
    ['mint', 'violet', 'blue'].includes(project.accent) &&
    (project.url === undefined || typeof project.url === 'string'),
  )) return false

  return true
}
