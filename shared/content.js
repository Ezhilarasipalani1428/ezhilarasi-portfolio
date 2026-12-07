/**
 * Single source of truth for the portfolio content.
 *
 * Everything here comes from Ezhilarasi P's resume. Nothing is invented:
 * no proficiency percentages, no employers, no locations, no project links
 * that do not exist.
 *
 * Imported by the Express seed (server) and the React fallback (client) so
 * the two can never drift apart.
 */

export const PROFILE = {
  name: 'Ezhilarasi P',
  firstName: 'Ezhilarasi',
  monogram: 'ez',
  role: 'Creative Developer',
  subRole: 'Computer Science Engineering Student',
  headline: 'Computer Science Engineering student building AI-powered products end to end.',
  intro:
    'Computer Science Engineering student at Panimalar Engineering College with a CGPA of 9.4 and a strong interest in software development, Artificial Intelligence and full-stack development. Skilled in Java, Python, JavaScript, SQL and Generative AI, with hands-on experience building LLM-powered applications using RAG and AI agents. I have solved 100+ LeetCode problems, which is how I keep my problem-solving sharp.',
  currentlyOpen: 'Open to internships and entry-level software roles.',
  email: 'ezhil8117@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/ezhilarasi-palani-7255ba351/',
    github: 'https://github.com/Ezhilarasipalani1428',
    leetcode: 'https://leetcode.com/u/ezhil_1428/',
  },
  stats: [
    { label: 'CGPA', value: '9.4', note: 'out of 10.0' },
    { label: 'LeetCode', value: '100+', note: 'problems solved' },
    { label: 'AI builds', value: '03', note: 'LLM applications' },
    { label: 'NPTEL Java', value: '90%', note: 'certified' },
  ],
  principles: [
    {
      title: 'Understand before building',
      body: 'I read the problem, sketch the data flow, then choose the smallest stack that can carry it. Most of my projects started as one diagram on paper.',
    },
    {
      title: 'Learn by shipping',
      body: 'Tutorials get me started, but nothing sticks until I ship something that runs end to end — a retrieval pipeline, an agent loop, a working UI.',
    },
    {
      title: 'Practice the fundamentals',
      body: '100+ LeetCode problems and a 9.4 CGPA are the two habits that keep my reasoning honest: patterns first, optimise second.',
    },
  ],
  goals: [
    'Contribute to production software as a software engineering intern.',
    'Go deeper on LLM systems: retrieval quality, evaluation and agent reliability.',
    'Build full-stack products where the AI is genuinely useful, not decorative.',
  ],
  softSkills: [
    'Problem Solving',
    'Critical Thinking',
    'Teamwork and Collaboration',
    'Communication',
    'Time Management',
    'Creativity',
  ],
  languages: [
    { name: 'English', level: 'Professional proficiency' },
    { name: 'Tamil', level: 'Native proficiency' },
    { name: 'Hindi', level: 'Read and write' },
  ],
};

export const EDUCATION = [
  {
    id: 'pec',
    institution: 'Panimalar Engineering College',
    degree: 'B.E. — Computer Science and Engineering',
    department: 'Computer Science and Engineering',
    period: '2025 — 2029',
    score: '9.4 / 10.0',
    scoreLabel: 'CGPA',
    current: true,
    highlights: [
      'Current CGPA of 9.4 out of 10.0',
      'Coursework focus: Data Structures and Algorithms, Object-Oriented Programming, Databases',
      'Building AI and full-stack projects alongside coursework',
    ],
  },
  {
    id: 'xii',
    institution: 'Little Flower Matriculation Higher Secondary School',
    degree: 'Higher Secondary (Class XII)',
    department: 'Science stream',
    period: 'Completed',
    score: '93%',
    scoreLabel: 'Class XII',
    current: false,
    highlights: ['Class XII — 93%', 'Secondary (Class X) — 93%'],
  },
];

export const SKILL_GROUPS = [
  {
    id: 'languages',
    name: 'Programming Languages',
    blurb: 'The languages I reach for first.',
    skills: ['Java', 'Python', 'C', 'C++'],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    blurb: 'Interfaces, from a script to a shipped screen.',
    skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Streamlit', 'Tkinter'],
  },
  {
    id: 'backend',
    name: 'Backend',
    blurb: 'Servers, APIs and model calls.',
    skills: ['Node.js', 'Python', 'LLM APIs', 'Gemini API', 'Groq API'],
  },
  {
    id: 'databases',
    name: 'Databases',
    blurb: 'Relational storage and vector retrieval.',
    skills: ['SQL', 'MySQL', 'MongoDB', 'ChromaDB (vector DB)'],
  },
  {
    id: 'ai',
    name: 'AI & Machine Learning',
    blurb: 'Applied Generative AI, built and debugged.',
    skills: [
      'Generative AI',
      'Large Language Models',
      'Retrieval-Augmented Generation',
      'AI Agents',
      'Prompt design',
      'NumPy',
      'Pandas',
    ],
  },
  {
    id: 'tools',
    name: 'Tools & Core CS',
    blurb: 'The everyday workbench.',
    skills: [
      'Git',
      'GitHub',
      'VS Code',
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'PyMuPDF',
    ],
  },
];

export const PROJECTS = [
  {
    id: 'rag-assistant',
    slug: 'generative-ai-knowledge-assistant',
    title: 'Generative AI Knowledge Assistant',
    kicker: 'Retrieval-Augmented Generation',
    summary:
      'An AI-powered knowledge assistant that answers questions based on the documents you upload.',
    description:
      'Built an assistant that reads uploaded documents, retrieves the passages that actually matter and answers from them instead of guessing. Retrieval-Augmented Generation keeps every answer anchored to the source material, and ChromaDB handles vector storage and semantic retrieval over the document chunks.',
    tech: ['Python', 'Streamlit', 'Gemini API', 'ChromaDB', 'PyMuPDF'],
    features: [
      'Document upload and parsing with PyMuPDF',
      'Chunking plus embedding into ChromaDB for semantic retrieval',
      'RAG pipeline that grounds each answer in retrieved context',
      'Streamlit interface for upload, question and answer',
    ],
    links: {
      repo: 'https://github.com/Ezhilarasipalani1428',
      demo: null,
    },
    sortOrder: 1,
    featured: true,
  },
  {
    id: 'agentic-research',
    slug: 'agentic-ai-research-report-generator',
    title: 'Agentic AI Research & Report Generation',
    kicker: 'AI Agents',
    summary:
      'An agent-based system that automates information gathering and turns it into structured reports.',
    description:
      'Designed an agent workflow that researches a topic across several steps and assembles the findings into a structured report. The interesting part was not the model call — it was keeping multi-step work organised, so each stage produces something the next stage can use.',
    tech: ['Python', 'Generative AI', 'AI Agents'],
    features: [
      'Multi-step agent workflow instead of a single prompt',
      'Automated information gathering stage',
      'Structured, section-by-section report generation',
      'Organised intermediate output between stages',
    ],
    links: {
      repo: 'https://github.com/Ezhilarasipalani1428',
      demo: null,
    },
    sortOrder: 2,
    featured: true,
  },
  {
    id: 'support-agent',
    slug: 'ai-customer-support-agent',
    title: 'AI Customer Support Agent',
    kicker: 'LLM API integration',
    summary:
      'A support application that answers user queries through an LLM API and automates first-line responses.',
    description:
      'An AI-powered customer support application that handles incoming user queries and generates relevant responses by integrating an LLM API through Groq. The goal was a support loop that feels immediate — fast inference, clear answers, and a fallback path when the model is not confident.',
    tech: ['Python', 'Generative AI', 'Groq API'],
    features: [
      'Query handling for incoming customer questions',
      'LLM API integration with Groq for low-latency responses',
      'Automated support interaction flow',
      'Response generation tuned for clarity',
    ],
    links: {
      repo: 'https://github.com/Ezhilarasipalani1428',
      demo: null,
    },
    sortOrder: 3,
    featured: false,
  },
];

export const EXPERIENCE = [
  {
    id: 'career-solutions',
    organisation: 'Career Solutions',
    role: 'Data Science Intern',
    period: 'December 2026 (15 days)',
    type: 'Technical Internship',
    summary: 'Participating in a 15-day technical internship focused on Data Science.',
    points: [
      'Participating in technical training focused on Data Science.',
    ],
  },
  {
    id: 'leetcode',
    organisation: 'LeetCode',
    role: 'Problem-solving practice',
    period: 'Ongoing',
    type: 'Practice',
    summary: '100+ problems solved across data structures and algorithms.',
    points: [
      'Practised data structures and algorithms through coding problems.',
      'Strengthened logical reasoning, algorithmic thinking and problem-solving.',
    ],
  },
  {
    id: 'independent',
    organisation: 'Independent projects',
    role: 'Builder — AI and full-stack applications',
    period: 'Ongoing',
    type: 'Project work',
    summary:
      'Designed and shipped three LLM-powered applications end to end, from data layer to interface.',
    points: [
      'Built RAG pipelines with vector storage and semantic retrieval.',
      'Designed multi-step agent workflows for research and reporting.',
      'Integrated third-party LLM APIs (Gemini, Groq) into working apps.',
      'Implemented the UI layer in Streamlit and built interactive Python tools with Tkinter.',
    ],
  },
];

export const EXPERIENCE_NOTE =
  'Technical internship experience alongside independent AI projects and algorithmic practice.';

export const ACHIEVEMENTS = [
  {
    id: 'nptel',
    title: 'NPTEL — Programming in Java',
    value: '90%',
    category: 'Certification',
    detail: 'Scored 90% in the NPTEL Programming in Java certification.',
  },
  {
    id: 'nasscom',
    title: 'NASSCOM — Data Science using Python',
    value: 'Certified',
    category: 'Certification',
    detail: 'Certified in Data Science using Python through NASSCOM.',
  },
  {
    id: 'mdca',
    title: 'MDCA Certificate',
    value: 'C, C++, Python',
    category: 'Certification',
    detail: 'MDCA certification covering C, C++ and Python.',
  },
  {
    id: 'ms365',
    title: 'Microsoft Office 365 Fundamentals',
    value: 'Certified',
    category: 'Certification',
    detail: 'Microsoft Office 365 Fundamentals certification.',
  },
  {
    id: 'leetcode-100',
    title: 'LeetCode — 100+ problems solved',
    value: '100+',
    category: 'Coding practice',
    detail: 'Consistent algorithm practice across data structures and problem patterns.',
  },
  {
    id: 'cgpa',
    title: 'Academic record — CGPA 9.4',
    value: '9.4 / 10',
    category: 'Academics',
    detail: 'Current CGPA of 9.4 out of 10.0 at Panimalar Engineering College.',
  },
  {
    id: 'class12',
    title: 'Class XII — 93%',
    value: '93%',
    category: 'Academics',
    detail: 'Little Flower Matriculation Higher Secondary School.',
  },
  {
    id: 'class10',
    title: 'Class X — 93%',
    value: '93%',
    category: 'Academics',
    detail: 'Little Flower Matriculation Higher Secondary School.',
  },
];

/**
 * The eight frames of the circular navigation, in orbit order.
 * `accent` tints the mini-website; `ink` switches a frame to dark mode.
 */
export const SECTIONS = [
  { id: 'home', num: '01', label: 'Home', accent: '#f2f6c9', ink: false },
  { id: 'about', num: '02', label: 'About', accent: '#fbf1e4', ink: false },
  { id: 'education', num: '03', label: 'Education', accent: '#e9eef7', ink: false },
  { id: 'skills', num: '04', label: 'Skills', accent: '#f7f0c9', ink: false },
  { id: 'projects', num: '05', label: 'Projects', accent: '#e8f1e4', ink: false },
  { id: 'experience', num: '06', label: 'Experience', accent: '#fbe9e7', ink: false },
  { id: 'achievements', num: '07', label: 'Achievements', accent: '#f4efe3', ink: false },
  { id: 'contact', num: '08', label: 'Contact', accent: '#1a1a1c', ink: true },
];

export const CONTENT = {
  profile: PROFILE,
  education: EDUCATION,
  skillGroups: SKILL_GROUPS,
  projects: PROJECTS,
  experience: EXPERIENCE,
  experienceNote: EXPERIENCE_NOTE,
  achievements: ACHIEVEMENTS,
  sections: SECTIONS,
};
