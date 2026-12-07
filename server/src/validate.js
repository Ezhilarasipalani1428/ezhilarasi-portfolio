const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const str = (value) => (typeof value === 'string' ? value.trim() : '');
const list = (value) =>
  Array.isArray(value) ? value.map(str).filter(Boolean) : [];

export function validateMessage(body = {}) {
  const errors = {};
  const name = str(body.name);
  const email = str(body.email);
  const message = str(body.message);

  if (name.length < 2 || name.length > 120) errors.name = 'Name must be 2–120 characters.';
  if (!EMAIL_RE.test(email) || email.length > 190) errors.email = 'A valid email address is required.';
  if (message.length < 12) errors.message = 'Message must be at least 12 characters.';
  if (message.length > 5000) errors.message = 'Message must be under 5000 characters.';

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    value: { name, email, message },
  };
}

export function validateProject(body = {}, { partial = false } = {}) {
  const errors = {};
  const title = str(body.title);
  const summary = str(body.summary);
  const rawSlug = str(body.slug);
  const slug = rawSlug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  if (!partial || body.title !== undefined) {
    if (title.length < 2 || title.length > 200) errors.title = 'Title must be 2–200 characters.';
  }
  if (!partial || body.summary !== undefined) {
    if (summary.length < 8 || summary.length > 600) errors.summary = 'Summary must be 8–600 characters.';
  }
  if (!slug || !SLUG_RE.test(slug) || slug.length > 160) {
    errors.slug = 'Slug must be lowercase letters, numbers and single hyphens.';
  }

  const repoUrl = str(body.repoUrl) || null;
  const demoUrl = str(body.demoUrl) || null;
  if (repoUrl && !/^https?:\/\//i.test(repoUrl)) errors.repoUrl = 'Repo URL must start with http(s)://';
  if (demoUrl && !/^https?:\/\//i.test(demoUrl)) errors.demoUrl = 'Demo URL must start with http(s)://';

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    value: {
      title,
      slug,
      kicker: str(body.kicker).slice(0, 160),
      summary,
      description: str(body.description).slice(0, 6000),
      tech: list(body.tech).slice(0, 20),
      features: list(body.features).slice(0, 20),
      repoUrl,
      demoUrl,
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
      featured: Boolean(body.featured),
    },
  };
}

export function validateLogin(body = {}) {
  const email = str(body.email);
  const password = str(body.password);
  const errors = {};
  if (!EMAIL_RE.test(email)) errors.email = 'A valid email is required.';
  if (password.length < 6) errors.password = 'Password must be at least 6 characters.';
  return { ok: Object.keys(errors).length === 0, errors, value: { email, password } };
}
