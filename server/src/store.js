import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { CONTENT } from '../../shared/content.js';
import { SITE_CONTENT, SEED_PROJECTS, adminSeed } from './seed.js';
import { connectMysql, hasMysqlConfig } from './db.js';

/**
 * One interface, two drivers:
 *   - mysql : production (projects, messages and admins live in real tables)
 *   - json  : zero-config local fallback (server/data/store.json)
 * The API never knows which one is behind it.
 */

const DATA_FILE = path.resolve(process.cwd(), 'data/store.json');

const normaliseProject = (row) => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  kicker: row.kicker || '',
  summary: row.summary,
  description: row.description,
  tech: typeof row.tech === 'string' ? JSON.parse(row.tech) : row.tech || [],
  features: typeof row.features === 'string' ? JSON.parse(row.features) : row.features || [],
  links: {
    repo: row.repoUrl || row.repo_url || null,
    demo: row.demoUrl || row.demo_url || null,
  },
  sortOrder: Number(row.sortOrder ?? row.sort_order ?? 0),
  featured: Boolean(row.featured),
});

/* ---------------------------------------------------------------- JSON ---- */

async function readStore() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeStore(data) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

async function jsonStore() {
  let data = await readStore();
  if (!data) {
    const seed = adminSeed();
    data = {
      content: SITE_CONTENT,
      projects: SEED_PROJECTS.map((project, index) => ({
        ...project,
        id: index + 1,
        tech: project.tech,
        features: project.features,
      })),
      messages: [],
      admins: [
        {
          id: 1,
          email: seed.email,
          name: seed.name,
          passwordHash: await bcrypt.hash(seed.password, 10),
        },
      ],
      nextProjectId: SEED_PROJECTS.length + 1,
      nextMessageId: 1,
    };
    await writeStore(data);
  }

  return {
    kind: 'json',

    async getContent() {
      const fresh = (await readStore()) || data;
      return fresh.content;
    },

    async listProjects() {
      const fresh = (await readStore()) || data;
      return [...fresh.projects]
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        .map(normaliseProject);
    },

    async createProject(payload) {
      const fresh = (await readStore()) || data;
      const project = {
        ...payload,
        id: fresh.nextProjectId,
      };
      fresh.projects.push(project);
      fresh.nextProjectId += 1;
      await writeStore(fresh);
      return normaliseProject(project);
    },

    async updateProject(id, payload) {
      const fresh = (await readStore()) || data;
      const index = fresh.projects.findIndex((project) => Number(project.id) === Number(id));
      if (index < 0) return null;
      fresh.projects[index] = { ...fresh.projects[index], ...payload, id: fresh.projects[index].id };
      await writeStore(fresh);
      return normaliseProject(fresh.projects[index]);
    },

    async deleteProject(id) {
      const fresh = (await readStore()) || data;
      const before = fresh.projects.length;
      fresh.projects = fresh.projects.filter((project) => Number(project.id) !== Number(id));
      await writeStore(fresh);
      return fresh.projects.length < before;
    },

    async createMessage(payload) {
      const fresh = (await readStore()) || data;
      const message = {
        ...payload,
        id: fresh.nextMessageId,
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      fresh.messages.unshift(message);
      fresh.nextMessageId += 1;
      await writeStore(fresh);
      return message;
    },

    async listMessages() {
      const fresh = (await readStore()) || data;
      return fresh.messages;
    },

    async setMessageStatus(id, status) {
      const fresh = (await readStore()) || data;
      const message = fresh.messages.find((item) => Number(item.id) === Number(id));
      if (!message) return null;
      message.status = status;
      await writeStore(fresh);
      return message;
    },

    async findAdminByEmail(email) {
      const fresh = (await readStore()) || data;
      return fresh.admins.find((admin) => admin.email === String(email).toLowerCase()) || null;
    },
  };
}

/* --------------------------------------------------------------- MySQL ---- */

function mysqlStore(pool) {
  return {
    kind: 'mysql',

    async getContent() {
      const [rows] = await pool.query('SELECT content_key, content_value FROM site_content');
      const content = {};
      rows.forEach((row) => {
        content[row.content_key] =
          typeof row.content_value === 'string' ? JSON.parse(row.content_value) : row.content_value;
      });
      return { ...SITE_CONTENT, ...content };
    },

    async listProjects() {
      const [rows] = await pool.query(
        'SELECT * FROM projects ORDER BY sort_order ASC, id ASC'
      );
      return rows.map(normaliseProject);
    },

    async createProject(payload) {
      const [result] = await pool.query(
        `INSERT INTO projects
           (slug, title, kicker, summary, description, tech, features, repo_url, demo_url, sort_order, featured)
         VALUES (?, ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), ?, ?, ?, ?)`,
        [
          payload.slug,
          payload.title,
          payload.kicker || '',
          payload.summary,
          payload.description || '',
          JSON.stringify(payload.tech || []),
          JSON.stringify(payload.features || []),
          payload.repoUrl || null,
          payload.demoUrl || null,
          payload.sortOrder ?? 0,
          payload.featured ? 1 : 0,
        ]
      );
      const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [result.insertId]);
      return normaliseProject(rows[0]);
    },

    async updateProject(id, payload) {
      await pool.query(
        `UPDATE projects SET
           slug = ?, title = ?, kicker = ?, summary = ?, description = ?,
           tech = CAST(? AS JSON), features = CAST(? AS JSON),
           repo_url = ?, demo_url = ?, sort_order = ?, featured = ?
         WHERE id = ?`,
        [
          payload.slug,
          payload.title,
          payload.kicker || '',
          payload.summary,
          payload.description || '',
          JSON.stringify(payload.tech || []),
          JSON.stringify(payload.features || []),
          payload.repoUrl || null,
          payload.demoUrl || null,
          payload.sortOrder ?? 0,
          payload.featured ? 1 : 0,
          id,
        ]
      );
      const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [id]);
      return rows.length ? normaliseProject(rows[0]) : null;
    },

    async deleteProject(id) {
      const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [id]);
      return result.affectedRows > 0;
    },

    async createMessage(payload) {
      const [result] = await pool.query(
        'INSERT INTO messages (name, email, message, ip_hash) VALUES (?, ?, ?, ?)',
        [payload.name, payload.email, payload.message, payload.ipHash || null]
      );
      const [rows] = await pool.query(
        'SELECT id, name, email, message, status, created_at FROM messages WHERE id = ?',
        [result.insertId]
      );
      const row = rows[0];
      return { ...row, createdAt: row.created_at };
    },

    async listMessages() {
      const [rows] = await pool.query(
        'SELECT id, name, email, message, status, created_at FROM messages ORDER BY created_at DESC LIMIT 200'
      );
      return rows.map((row) => ({ ...row, createdAt: row.created_at }));
    },

    async setMessageStatus(id, status) {
      await pool.query('UPDATE messages SET status = ? WHERE id = ?', [status, id]);
      const [rows] = await pool.query(
        'SELECT id, name, email, message, status, created_at FROM messages WHERE id = ?',
        [id]
      );
      return rows.length ? { ...rows[0], createdAt: rows[0].created_at } : null;
    },

    async findAdminByEmail(email) {
      const [rows] = await pool.query('SELECT * FROM admins WHERE email = ? LIMIT 1', [
        String(email).toLowerCase(),
      ]);
      if (!rows.length) return null;
      const row = rows[0];
      return { id: row.id, email: row.email, name: row.name, passwordHash: row.password_hash };
    },
  };
}

/* ------------------------------------------------------------- singleton -- */

let instance = null;
let booting = null;

export async function getStore() {
  if (instance) return instance;
  if (booting) return booting;

  booting = (async () => {
    if (hasMysqlConfig()) {
      try {
        const pool = await connectMysql();
        console.log('[db] connected to MySQL');
        instance = mysqlStore(pool);
        return instance;
      } catch (error) {
        if (process.env.NODE_ENV === 'production') {
          throw new Error(`MySQL connection failed: ${error.message}`);
        }

        console.warn(
          `[db] MySQL unavailable (${error.message}) - using local JSON storage`
        );
      }
    } else if (process.env.NODE_ENV === 'production') {
      throw new Error('MySQL must be configured in production.');
    } else {
      console.log('[db] no MySQL configured - using local JSON storage');
    }

    instance = await jsonStore();
    return instance;
  })();

  return booting;
}

export async function getPortfolio() {
  const store = await getStore();
  const content = await store.getContent();
  const projects = await store.listProjects();
  return {
    profile: content.profile || CONTENT.profile,
    education: content.education || CONTENT.education,
    skillGroups: content.skillGroups || CONTENT.skillGroups,
    experience: content.experience || CONTENT.experience,
    experienceNote: content.experienceNote || CONTENT.experienceNote,
    achievements: content.achievements || CONTENT.achievements,
    sections: content.sections || CONTENT.sections,
    projects,
    storage: store.kind,
  };
}
