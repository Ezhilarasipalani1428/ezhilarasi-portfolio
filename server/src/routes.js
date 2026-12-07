import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { getStore, getPortfolio } from './store.js';
import { validateMessage, validateProject, validateLogin } from './validate.js';


/* Very small in-memory rate limiter: 6 contact messages per IP per 10 minutes. */
const hits = new Map();
function rateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const window = 10 * 60 * 1000;
  const entry = hits.get(key) || { count: 0, reset: now + window };
  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + window;
  }
  entry.count += 1;
  hits.set(key, entry);
  if (entry.count > 6) {
    return res.status(429).json({ message: 'Too many messages from this address. Try again later.' });
  }
  return next();
}

function sign(admin) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET must be configured.');
  return jwt.sign({ sub: admin.id, email: admin.email, name: admin.name }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
}

function requireAuth(req, res, next) {
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Authentication is not configured.' });
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentication required.' });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

export default function buildRoutes() {
  const router = express.Router();

  router.get('/health', async (req, res) => {
    const store = await getStore();
    res.json({ ok: true, storage: store.kind, time: new Date().toISOString() });
  });

  router.get('/portfolio', async (req, res, next) => {
    try {
      const data = await getPortfolio();
      res.set('Cache-Control', 'public, max-age=30');
      res.json(data);
    } catch (error) {
      next(error);
    }
  });

  router.get('/projects', async (req, res, next) => {
    try {
      const store = await getStore();
      res.json({ projects: await store.listProjects() });
    } catch (error) {
      next(error);
    }
  });

  router.get('/projects/:slug', async (req, res, next) => {
    try {
      const store = await getStore();
      const projects = await store.listProjects();
      const project = projects.find((item) => item.slug === req.params.slug);
      if (!project) return res.status(404).json({ message: 'Project not found.' });
      return res.json({ project });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/contact', rateLimit, async (req, res, next) => {
    try {
      const { ok, errors, value } = validateMessage(req.body);
      if (!ok) return res.status(422).json({ message: 'Please check the form.', errors });

      const store = await getStore();
      const ipHash = crypto
        .createHash('sha256')
        .update(`${req.ip}|${process.env.JWT_SECRET || 'salt'}`)
        .digest('hex')
        .slice(0, 40);

      const message = await store.createMessage({ ...value, ipHash });
      return res.status(201).json({ ok: true, id: message.id });
    } catch (error) {
      return next(error);
    }
  });

  /* ------------------------------------------------------------- admin ---- */

  router.post('/admin/login', async (req, res, next) => {
    try {
      const { ok, errors, value } = validateLogin(req.body);
      if (!ok) return res.status(422).json({ message: 'Invalid credentials.', errors });

      const store = await getStore();
      const admin = await store.findAdminByEmail(value.email);
      const valid = admin ? await bcrypt.compare(value.password, admin.passwordHash) : false;
      if (!admin || !valid) return res.status(401).json({ message: 'Email or password is incorrect.' });

      return res.json({
        token: sign(admin),
        admin: { id: admin.id, email: admin.email, name: admin.name },
      });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/admin/me', requireAuth, (req, res) => {
    res.json({ admin: { id: req.admin.sub, email: req.admin.email, name: req.admin.name } });
  });

  router.get('/admin/projects', requireAuth, async (req, res, next) => {
    try {
      const store = await getStore();
      res.json({ projects: await store.listProjects() });
    } catch (error) {
      next(error);
    }
  });

  router.post('/admin/projects', requireAuth, async (req, res, next) => {
    try {
      const { ok, errors, value } = validateProject(req.body);
      if (!ok) return res.status(422).json({ message: 'Please check the project fields.', errors });

      const store = await getStore();
      const existing = await store.listProjects();
      if (existing.some((project) => project.slug === value.slug)) {
        return res.status(409).json({ message: 'That slug is already used by another project.' });
      }
      const project = await store.createProject(value);
      return res.status(201).json({ project });
    } catch (error) {
      return next(error);
    }
  });

  router.put('/admin/projects/:id', requireAuth, async (req, res, next) => {
    try {
      const { ok, errors, value } = validateProject(req.body);
      if (!ok) return res.status(422).json({ message: 'Please check the project fields.', errors });

      const store = await getStore();
      const existing = await store.listProjects();
      const clash = existing.find(
        (project) => project.slug === value.slug && String(project.id) !== String(req.params.id)
      );
      if (clash) return res.status(409).json({ message: 'That slug is already used by another project.' });

      const project = await store.updateProject(req.params.id, value);
      if (!project) return res.status(404).json({ message: 'Project not found.' });
      return res.json({ project });
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/admin/projects/:id', requireAuth, async (req, res, next) => {
    try {
      const store = await getStore();
      const removed = await store.deleteProject(req.params.id);
      if (!removed) return res.status(404).json({ message: 'Project not found.' });
      return res.json({ ok: true });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/admin/messages', requireAuth, async (req, res, next) => {
    try {
      const store = await getStore();
      res.json({ messages: await store.listMessages() });
    } catch (error) {
      next(error);
    }
  });

  router.patch('/admin/messages/:id', requireAuth, async (req, res, next) => {
    try {
      const status = req.body?.status;
      if (!['new', 'read'].includes(status)) {
        return res.status(422).json({ message: 'Status must be "new" or "read".' });
      }
      const store = await getStore();
      const message = await store.setMessageStatus(req.params.id, status);
      if (!message) return res.status(404).json({ message: 'Message not found.' });
      return res.json({ message });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
