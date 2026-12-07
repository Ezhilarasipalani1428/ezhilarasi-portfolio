import { CONTENT } from '../../shared/content.js';

/** Static, read-only site content (edited in code, seeded into the database). */
export const SITE_CONTENT = {
  profile: CONTENT.profile,
  education: CONTENT.education,
  skillGroups: CONTENT.skillGroups,
  experience: CONTENT.experience,
  experienceNote: CONTENT.experienceNote,
  achievements: CONTENT.achievements,
  sections: CONTENT.sections,
};

/** Projects are editable at runtime from the admin dashboard. */
export const SEED_PROJECTS = CONTENT.projects.map((project) => ({
  slug: project.slug,
  title: project.title,
  kicker: project.kicker,
  summary: project.summary,
  description: project.description,
  tech: project.tech,
  features: project.features,
  repoUrl: project.links?.repo || null,
  demoUrl: project.links?.demo || null,
  sortOrder: project.sortOrder ?? 0,
  featured: Boolean(project.featured),
}));

export function adminSeed() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured.');
  }

  return {
    email: email.toLowerCase(),
    password,
    name: process.env.ADMIN_NAME || 'Ezhilarasi P',
  };
}
